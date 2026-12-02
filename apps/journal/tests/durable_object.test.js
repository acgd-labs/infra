import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TraderAccountDO } from '../src/durable_object.js';

function makeState() {
  const rows = new Map();
  const refreshRequests = new Map();
  return {
    blockConcurrencyWhile: fn => fn(),
    request(requestId, accountName, expires_at = Date.now() + 60_000) {
      refreshRequests.set(requestId, { request_id: requestId, account_name: accountName, expires_at });
    },
    storage: { sql: { exec(sql, ...params) {
      if (sql.includes('SELECT sequence')) return { toArray: () => rows.has(params[0]) ? [{ sequence: rows.get(params[0]).sequence }] : [] };
      if (sql.includes('SELECT request_id, account_name, expires_at')) return { toArray: () => refreshRequests.has(params[0]) ? [refreshRequests.get(params[0])] : [] };
      if (sql.includes('INSERT OR REPLACE INTO refresh_requests')) {
        refreshRequests.set(params[0], { request_id: params[0], account_name: params[1], expires_at: params[3] });
      }
      if (sql.includes('DELETE FROM refresh_requests')) {
        if (sql.includes('expires_at <= ?')) {
          for (const [id, row] of refreshRequests) if (row.expires_at <= params[0]) refreshRequests.delete(id);
        } else refreshRequests.delete(params[0]);
      }
      if (sql.includes('SELECT *') && sql.includes('WHERE')) return { toArray: () => rows.has(params[0]) ? [rows.get(params[0])] : [] };
      if (sql.includes('SELECT *') && sql.includes('ORDER BY')) return { toArray: () => [...rows.values()].sort((a, b) => a.account_name.localeCompare(b.account_name)) };
      if (sql.includes('INSERT OR REPLACE INTO snapshots')) {
        const [account_name, account_alias, environment, sequence, source_timestamp,
          received_timestamp, connection_state, denomination, pnl_json, positions_json,
          metrics_json, executions_json, performance_json, trades_json, orders_json] = params;
        rows.set(account_name, { account_name, account_alias, environment, sequence, source_timestamp,
          received_timestamp, connection_state, denomination, pnl_json, positions_json,
          metrics_json, executions_json, performance_json, trades_json, orders_json });
      }
      return { toArray: () => [] };
    } } }
  };
}

function snapshot(sequence, sourceTimestamp = new Date().toISOString(), accountName = 'APEX123') {
  return { accountName, accountAlias: accountName, environment: 'UNKNOWN', sequence,
    refreshRequestId: '00000000-0000-4000-8000-000000000001',
    sourceTimestamp, connectionState: 'Connected', denomination: 'USD',
    pnl: { realized: 10, unrealized: null }, positions: [] };
}

describe('TraderAccountDO', () => {
  it('returns no data before ingestion and preserves null P&L after ingestion', async () => {
    const state = makeState();
    const object = new TraderAccountDO(state, {});
    assert.equal((await object.getStatus('APEX123')).status, 'No data');
    state.request(snapshot(100).refreshRequestId, 'APEX123');
    assert.equal((await object.saveSnapshot(snapshot(100))).success, true);
    const status = await object.getStatus('APEX123');
    assert.equal(status.status, 'Live');
    assert.equal(status.pnl.unrealized, null);
  });

  it('rejects duplicate and older sequences, then accepts a newer one', async () => {
    const state = makeState();
    const object = new TraderAccountDO(state, {});
    state.request(snapshot(100).refreshRequestId, 'APEX123');
    await object.saveSnapshot(snapshot(100));
    assert.equal((await object.saveSnapshot(snapshot(100))).reason, 'out_of_order');
    assert.equal((await object.saveSnapshot(snapshot(99))).reason, 'out_of_order');
    state.request(snapshot(101).refreshRequestId, 'APEX123');
    assert.equal((await object.saveSnapshot(snapshot(101))).success, true);
    assert.equal((await object.getStatus('APEX123')).sequence, 101);
  });

  it('marks old source data delayed even if it was just received', async () => {
    const state = makeState();
    const object = new TraderAccountDO(state, {});
    state.request(snapshot(100).refreshRequestId, 'APEX123');
    await object.saveSnapshot(snapshot(100, new Date(Date.now() - 30_000).toISOString()));
    const status = await object.getStatus('APEX123');
    assert.equal(status.status, 'Delayed');
    assert.equal(status.stale, true);
    assert.ok(status.delaySeconds >= 30);
  });

  it('lists and reads separate accounts without mixing their positions or P&L', async () => {
    const state = makeState();
    const object = new TraderAccountDO(state, {});
    state.request(snapshot(100).refreshRequestId, 'APEX123');
    await object.saveSnapshot({ ...snapshot(100), pnl: { realized: 25, unrealized: 5 }, positions: [] });
    state.request(snapshot(101).refreshRequestId, 'TAKEPROFIT456');
    await object.saveSnapshot({ ...snapshot(101, new Date().toISOString(), 'TAKEPROFIT456'), pnl: { realized: -10, unrealized: null }, positions: [{ instrument: 'ES', quantity: 1 }] });
    const accounts = await object.listAccounts();
    assert.deepEqual(accounts.map(a => a.accountName), ['APEX123', 'TAKEPROFIT456']);
    assert.equal((await object.getStatus('APEX123')).pnl.realized, 25);
    assert.equal((await object.getStatus('TAKEPROFIT456')).positions.length, 1);
    assert.equal((await object.getStatus('MISSING')).status, 'No data');
  });
});
