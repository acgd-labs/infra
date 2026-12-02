import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker.js';

describe('Worker End-to-End API Routing & Integration', () => {
  let mockDoState;
  let env;
  const ownerContext = { access: { getIdentity: async () => ({ email: 'owner@gencdogus.net' }) } };

  beforeEach(() => {
    mockDoState = {
      sequence: 0,
      snapshot: null,
      saveSnapshot: async (data) => {
        if (data.sequence <= mockDoState.sequence) {
          return {
            success: false,
            reason: 'out_of_order',
            currentSequence: mockDoState.sequence,
            receivedSequence: data.sequence
          };
        }
        mockDoState.sequence = data.sequence;
        mockDoState.snapshot = data;
        return {
          success: true,
          sequence: data.sequence,
          receivedTimestamp: new Date().toISOString()
        };
      },
      getStatus: async (name) => {
        if (!mockDoState.snapshot || mockDoState.snapshot.accountName !== name) {
          return { status: 'No data', accountName: null, stale: true, positions: [] };
        }
        return {
          status: 'Live',
          accountName: mockDoState.snapshot.accountName,
          accountAlias: mockDoState.snapshot.accountAlias,
          environment: mockDoState.snapshot.environment,
          stale: false,
          sequence: mockDoState.snapshot.sequence,
          pnl: mockDoState.snapshot.pnl,
          positions: mockDoState.snapshot.positions
        };
      },
      listAccounts: async () => mockDoState.snapshot ? [{
        accountName: mockDoState.snapshot.accountName,
        accountAlias: mockDoState.snapshot.accountAlias,
        environment: mockDoState.snapshot.environment,
        status: 'Live',
        positionCount: mockDoState.snapshot.positions.length
      }] : []
    };

    env = {
      INGEST_SECRET: 'super-secure-secret-token-1234567890',
      ACCESS_AUD: 'aud-test-123',
      ACCESS_TEAM_DOMAIN: 'gencdogus',
      ALLOWED_EMAIL: 'owner@gencdogus.net',
      TRADER_DO: {
        getByName: (name) => {
          assert.equal(name, 'trader-accounts');
          return mockDoState;
        }
      }
    };
  });

  it('GET /logo.jpg returns 200 image/jpeg', async () => {
    const req = new Request('https://journal.gencdogus.net/logo.jpg');
    const res = await worker.fetch(req, env);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('Content-Type'), 'image/jpeg');
  });

  it('GET /health returns 200 with service information', async () => {
    const req = new Request('https://journal.gencdogus.net/health');
    const res = await worker.fetch(req, env);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.service, 'journal.gencdogus.net');
  });

  describe('Ingestion Endpoint (/api/ingest)', () => {
    it('rejects GET requests with 405 Method Not Allowed', async () => {
      const req = new Request('https://journal-ingest.gencdogus.net/api/ingest', { method: 'GET' });
      const res = await worker.fetch(req, env);
      assert.equal(res.status, 405);
      assert.equal(res.headers.get('Allow'), 'POST');
    });

    it('rejects unauthenticated requests with 401', async () => {
      const req = new Request('https://journal-ingest.gencdogus.net/api/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountName: 'APEX123' })
      });
      const res = await worker.fetch(req, env);
      assert.equal(res.status, 401);
      const json = await res.json();
      assert.match(json.error, /Unauthorized/);
    });

    it('rejects oversized payload (>64KB) with 413 Payload Too Large', async () => {
      const hugeData = 'x'.repeat(70000);
      const req = new Request('https://journal-ingest.gencdogus.net/api/ingest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Trader-Ingest-Secret': env.INGEST_SECRET
        },
        body: JSON.stringify({ huge: hugeData })
      });
      const res = await worker.fetch(req, env);
      assert.equal(res.status, 413);
    });

    it('rejects malformed JSON body with 400 Bad Request', async () => {
      const req = new Request('https://journal-ingest.gencdogus.net/api/ingest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Trader-Ingest-Secret': env.INGEST_SECRET
        },
        body: '{ malformed json'
      });
      const res = await worker.fetch(req, env);
      assert.equal(res.status, 400);
      const json = await res.json();
      assert.match(json.error, /Invalid JSON/);
    });

    it('accepts valid authenticated snapshot and stores it', async () => {
      const snapshot = {
        accountName: 'APEX123',
        accountAlias: 'Sim Primary',
        environment: 'SIM',
        sequence: 1,
        sourceTimestamp: new Date().toISOString(),
        refreshRequestId: '00000000-0000-4000-8000-000000000001',
        connectionState: 'Connected',
        denomination: 'USD',
        pnl: { realized: 200, unrealized: -50, total: 150 },
        positions: [{ instrument: 'ES 12-26', marketPosition: 'Long', quantity: 1, averagePrice: 5850.25, unrealizedPnL: -50 }]
      };

      const req = new Request('https://journal-ingest.gencdogus.net/api/ingest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Trader-Ingest-Secret': env.INGEST_SECRET
        },
        body: JSON.stringify(snapshot)
      });

      const res = await worker.fetch(req, env);
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.sequence, 1);
      assert.equal(mockDoState.sequence, 1);
    });

    it('returns 409 Conflict when out-of-order snapshot arrives', async () => {
      mockDoState.sequence = 10;

      const oldSnapshot = {
        accountName: 'APEX123',
        environment: 'SIM',
        sequence: 5,
        sourceTimestamp: new Date().toISOString(),
        refreshRequestId: '00000000-0000-4000-8000-000000000001',
        connectionState: 'Connected',
        denomination: 'USD',
        pnl: {},
        positions: []
      };

      const req = new Request('https://journal-ingest.gencdogus.net/api/ingest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Trader-Ingest-Secret': env.INGEST_SECRET
        },
        body: JSON.stringify(oldSnapshot)
      });

      const res = await worker.fetch(req, env);
      assert.equal(res.status, 409);
      const json = await res.json();
      assert.match(json.error, /Out-of-order/);
    });
  });

  describe('Read Endpoints (/api/status and /)', () => {
    it('GET /api/status without Access context returns 403', async () => {
      const req = new Request('https://journal.gencdogus.net/api/status?account=APEX123');
      const res = await worker.fetch(req, env);
      assert.equal(res.status, 403);
    });

    it('GET /api/status with valid Access token returns 200 and no-store cache header', async () => {
      mockDoState.snapshot = {
        accountName: 'APEX123',
        accountAlias: 'Sim Primary',
        environment: 'SIM',
        sequence: 1,
        pnl: { realized: 100 },
        positions: []
      };

      const req = new Request('https://journal.gencdogus.net/api/status?account=APEX123');
      const res = await worker.fetch(req, env, ownerContext);
      assert.equal(res.status, 200);
      assert.match(res.headers.get('Cache-Control'), /no-store/);

      const json = await res.json();
      assert.equal(json.status, 'Live');
      assert.equal(json.accountName, 'APEX123');
    });

    it('GET / without Access context returns 403 and denied HTML', async () => {
      const req = new Request('https://journal.gencdogus.net/');
      const res = await worker.fetch(req, env);
      assert.equal(res.status, 403);
      const html = await res.text();
      assert.match(html, /Access Restricted/);
    });

    it('GET / on journal.gencdogus.net without Access context returns 403 (not 404 Unknown host)', async () => {
      const req = new Request('https://journal.gencdogus.net/');
      const res = await worker.fetch(req, env);
      assert.equal(res.status, 403);
      const html = await res.text();
      assert.match(html, /Access Restricted/);
    });

    it('GET on untrusted hostname returns 404 Unknown host', async () => {
      const req = new Request('https://random.gencdogus.net/');
      const res = await worker.fetch(req, env);
      assert.equal(res.status, 404);
      const json = await res.json();
      assert.equal(json.error, 'Unknown host');
    });

    it('GET /api/accounts without Access context returns 403', async () => {
      const req = new Request('https://journal.gencdogus.net/api/accounts');
      const res = await worker.fetch(req, env);
      assert.equal(res.status, 403);
    });

    it('GET /api/accounts with valid Access token returns accounts list', async () => {
      mockDoState.snapshot = {
        accountName: 'APEX123',
        accountAlias: 'Funded PA 1',
        environment: 'SIM',
        sequence: 1,
        positions: []
      };

      const req = new Request('https://journal.gencdogus.net/api/accounts');
      const res = await worker.fetch(req, env, ownerContext);
      assert.equal(res.status, 200);
      assert.match(res.headers.get('Cache-Control'), /no-store/);

      const json = await res.json();
      assert.ok(Array.isArray(json.accounts));
      assert.equal(json.accounts.length, 1);
      assert.equal(json.accounts[0].accountName, 'APEX123');
    });

    it('GET /api/status without account query param returns 400', async () => {
      const req = new Request('https://journal.gencdogus.net/api/status');
      const res = await worker.fetch(req, env, ownerContext);
      assert.equal(res.status, 400);
      const json = await res.json();
      assert.match(json.error, /Select an available account/);
    });

    it('GET /api/status for excluded account (Sim101) returns 400', async () => {
      const req = new Request('https://journal.gencdogus.net/api/status?account=Sim101');
      const res = await worker.fetch(req, env, ownerContext);
      assert.equal(res.status, 400);
    });

    it('GET / with valid Access token returns 200 Home Portal HTML', async () => {
      const req = new Request('https://journal.gencdogus.net/');
      const res = await worker.fetch(req, env, ownerContext);
      assert.equal(res.status, 200);
      assert.match(res.headers.get('Content-Type'), /text\/html/);
      assert.match(res.headers.get('Cache-Control'), /no-store/);
      const html = await res.text();
      assert.match(html, /GD Labs/);
      assert.doesNotMatch(html, /badge-terminal/);
      assert.match(html, /href="https:\/\/gencdogus\.net"/);
      assert.match(html, /Trading Journal/);
      assert.match(html, /href="\/journal"/);
      assert.doesNotMatch(html, /Apex Drawdown Engine/);
      assert.doesNotMatch(html, /Automated Telemetry Bridge/);
      assert.doesNotMatch(html, /Institutional telemetry, precision trade analytics/);
    });

    it('GET /journal without Access context returns 403 and denied HTML', async () => {
      const req = new Request('https://journal.gencdogus.net/journal');
      const res = await worker.fetch(req, env);
      assert.equal(res.status, 403);
      const html = await res.text();
      assert.match(html, /Access Restricted/);
    });

    it('GET /journal with valid Access token returns 200 Trading Journal Dashboard', async () => {
      const req = new Request('https://journal.gencdogus.net/journal');
      const res = await worker.fetch(req, env, ownerContext);
      assert.equal(res.status, 200);
      assert.match(res.headers.get('Content-Type'), /text\/html/);
      assert.match(res.headers.get('Cache-Control'), /no-store/);
      const html = await res.text();
      assert.match(html, /Trading Journal/);
      assert.match(html, /Actual Positions/);
      assert.match(html, /id="accountSelect"/);
      assert.match(html, /id="refreshButton"/);
      assert.doesNotMatch(html, /badge-terminal/);
      assert.doesNotMatch(html, /class="nav-tab-link">Home<\/a>/);
      assert.match(html, /href="https:\/\/gencdogus\.net"/);
      assert.match(html, /<h1 class="hero-title">Trading Journal<\/h1>/);
    });

    it('confirms 404 for arbitrary trading/execution paths (guarantees read-only worker)', async () => {
      const paths = ['/api/order', '/api/orders', '/api/trade', '/api/flatten', '/api/cancel'];
      for (const p of paths) {
        const req = new Request(`https://journal.gencdogus.net${p}`, { method: 'POST' });
        const res = await worker.fetch(req, env);
        assert.equal(res.status, 404);
      }
    });
  });
});
