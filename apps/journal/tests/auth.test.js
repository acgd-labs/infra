import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { timingSafeEqualStrings, authenticateIngest, authenticateRead } from '../src/auth.js';

const env = {
  ACCESS_SERVICE_TOKEN_ID: 'test-token-id-123',
  ACCESS_SERVICE_TOKEN_SECRET: 'test-token-secret-xyz-456-789',
  INGEST_SECRET: 'server-secret-long-enough-32-bytes',
  ALLOWED_EMAIL: 'owner@gencdogus.net'
};

describe('authentication', () => {
  it('compares machine secrets', () => {
    assert.equal(timingSafeEqualStrings('same', 'same'), true);
    assert.equal(timingSafeEqualStrings('short', 'longer'), false);
    assert.equal(timingSafeEqualStrings('wrong', 'right'), false);
  });

  it('accepts the configured service token and rejects a wrong secret', () => {
    const url = 'https://journal-ingest.gencdogus.net/api/ingest';
    const valid = new Request(url, { headers: {
      'CF-Access-Client-Id': env.ACCESS_SERVICE_TOKEN_ID,
      'CF-Access-Client-Secret': env.ACCESS_SERVICE_TOKEN_SECRET
    }});
    const invalid = new Request(url, { headers: {
      'CF-Access-Client-Id': env.ACCESS_SERVICE_TOKEN_ID,
      'CF-Access-Client-Secret': 'wrong'
    }});
    assert.equal(authenticateIngest(valid, env).authenticated, true);
    assert.equal(authenticateIngest(invalid, env).authenticated, false);
  });

  it('accepts only the configured fallback ingest secret', () => {
    const url = 'https://journal-ingest.gencdogus.net/api/ingest';
    assert.equal(authenticateIngest(new Request(url, { headers: { 'X-Trader-Ingest-Secret': env.INGEST_SECRET } }), env).authenticated, true);
    assert.equal(authenticateIngest(new Request(url, { headers: { Authorization: `Bearer ${env.INGEST_SECRET}` } }), env).authenticated, true);
    assert.equal(authenticateIngest(new Request(url), env).authenticated, false);
  });

  it('rejects forged JWT and email headers without verified Access context', async () => {
    const request = new Request('https://journal.gencdogus.net/api/status', { headers: {
      'Cf-Access-Jwt-Assertion': 'forged.jwt.signature',
      'Cf-Access-Authenticated-User-Email': env.ALLOWED_EMAIL,
      'X-Trader-Ingest-Secret': env.INGEST_SECRET
    }});
    assert.equal((await authenticateRead(request, env, {})).authenticated, false);
  });

  it('accepts verified Access identity for the exact owner only', async () => {
    const request = new Request('https://journal.gencdogus.net/api/status');
    const owner = { access: { getIdentity: async () => ({ email: env.ALLOWED_EMAIL }) } };
    const other = { access: { getIdentity: async () => ({ email: 'other@gencdogus.net' }) } };
    assert.equal((await authenticateRead(request, env, owner)).authenticated, true);
    assert.equal((await authenticateRead(request, env, other)).authenticated, false);
    assert.equal((await authenticateRead(request, {}, owner)).authenticated, false);
  });
});
