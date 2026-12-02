const cfWorkersPkg = 'cloudflare:' + 'workers';
let BaseClass = class {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
  }
};

try {
  const mod = await import(cfWorkersPkg);
  if (mod && mod.DurableObject) {
    BaseClass = mod.DurableObject;
  }
} catch (e) {
  // Running in Node.js test environment, fallback class used
}

/**
 * TraderAccountDO
 * Durable Object maintaining the latest snapshot for each reported account.
 * Uses SQLite storage engine for durable atomic commits and strictly rejects out-of-order snapshots.
 */
export class TraderAccountDO extends BaseClass {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx = ctx;
    this.env = env;

    // Initialize SQLite schema
    ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS snapshots (
          account_name TEXT PRIMARY KEY,
          account_alias TEXT,
          environment TEXT,
          sequence INTEGER NOT NULL,
          source_timestamp TEXT NOT NULL,
          received_timestamp TEXT NOT NULL,
          connection_state TEXT NOT NULL,
          denomination TEXT NOT NULL,
          pnl_json TEXT NOT NULL,
          positions_json TEXT NOT NULL,
          metrics_json TEXT,
          executions_json TEXT,
          performance_json TEXT,
          trades_json TEXT,
          orders_json TEXT
        )
      `);
      try { this.ctx.storage.sql.exec("ALTER TABLE snapshots ADD COLUMN metrics_json TEXT"); } catch (_) {}
      try { this.ctx.storage.sql.exec("ALTER TABLE snapshots ADD COLUMN executions_json TEXT"); } catch (_) {}
      try { this.ctx.storage.sql.exec("ALTER TABLE snapshots ADD COLUMN performance_json TEXT"); } catch (_) {}
      try { this.ctx.storage.sql.exec("ALTER TABLE snapshots ADD COLUMN trades_json TEXT"); } catch (_) {}
      try { this.ctx.storage.sql.exec("ALTER TABLE snapshots ADD COLUMN orders_json TEXT"); } catch (_) {}
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS refresh_requests (
          request_id TEXT PRIMARY KEY,
          account_name TEXT NOT NULL,
          created_at INTEGER NOT NULL,
          expires_at INTEGER NOT NULL
        )
      `);
      this.ctx.storage.sql.exec("DELETE FROM snapshots WHERE account_name = 'Apex_Test' OR account_name LIKE '%test%'");
    });
  }

  async fetch(request) {
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response('WebSocket upgrade required', { status: 426 });
    }
    if (typeof WebSocketPair === 'undefined' || !this.ctx.acceptWebSocket) {
      return new Response('WebSocket hibernation is unavailable', { status: 503 });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server, ['ninjatrader']);
    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage() {
    // The desktop connector is command-driven. It does not stream account data
    // or send periodic polling messages while the dashboard is idle.
  }

  webSocketClose() {}

  webSocketError() {}

  async requestSnapshot(requestId, accountName) {
    const sockets = this.ctx.getWebSockets ? this.ctx.getWebSockets('ninjatrader') : [];
    const connectedSockets = sockets.filter(socket => socket.readyState === 1);
    if (connectedSockets.length === 0) return { connected: false };

    const now = Date.now();
    this.ctx.storage.sql.exec('DELETE FROM refresh_requests WHERE expires_at <= ?', now);
    this.ctx.storage.sql.exec(
      'INSERT OR REPLACE INTO refresh_requests (request_id, account_name, created_at, expires_at) VALUES (?, ?, ?, ?)',
      requestId,
      accountName,
      now,
      now + 60_000
    );

    const message = JSON.stringify({ type: 'snapshot', requestId, accountName });
    let delivered = 0;
    for (const socket of connectedSockets) {
      try {
        socket.send(message);
        delivered++;
      } catch (_) {}
    }

    if (delivered === 0) {
      this.ctx.storage.sql.exec('DELETE FROM refresh_requests WHERE request_id = ?', requestId);
      return { connected: false };
    }
    return { connected: true, requestId, accountName, requestedAt: new Date(now).toISOString() };
  }

  async completeSnapshotRequest(requestId) {
    this.ctx.storage.sql.exec('DELETE FROM refresh_requests WHERE request_id = ?', requestId);
    return { completed: true };
  }

  /**
   * Saves a validated snapshot atomically.
   * Rejects snapshots whose sequence number is <= the current stored sequence.
   *
   * @param {any} snapshot Validated snapshot data
   * @returns {{ success: boolean, sequence?: number, currentSequence?: number, reason?: string }}
   */
  async saveSnapshot(snapshot) {
    const accountName = snapshot.accountName;

    // Check existing sequence
    const existingRows = this.ctx.storage.sql.exec(
      "SELECT sequence FROM snapshots WHERE account_name = ?",
      accountName
    ).toArray();

    if (existingRows.length > 0) {
      const currentSeq = Number(existingRows[0].sequence);
      if (snapshot.sequence <= currentSeq) {
        return {
          success: false,
          reason: "out_of_order",
          currentSequence: currentSeq,
          receivedSequence: snapshot.sequence
        };
      }
    }

    const requestRows = this.ctx.storage.sql.exec(
      'SELECT request_id, account_name, expires_at FROM refresh_requests WHERE request_id = ?',
      snapshot.refreshRequestId
    ).toArray();
    if (requestRows.length === 0 || Number(requestRows[0].expires_at) <= Date.now() ||
        (requestRows[0].account_name !== '*' && requestRows[0].account_name !== accountName)) {
      return { success: false, reason: 'refresh_not_requested' };
    }

    const receivedTimestamp = new Date().toISOString();
    const pnlJson = JSON.stringify(snapshot.pnl);
    const positionsJson = JSON.stringify(snapshot.positions);
    const metricsJson = JSON.stringify(snapshot.metrics || {});
    const executionsJson = JSON.stringify(snapshot.executions || []);
    const performanceJson = JSON.stringify(snapshot.performance || {});
    const tradesJson = JSON.stringify(snapshot.trades || []);
    const ordersJson = JSON.stringify(snapshot.orders || { stats: {}, recent: [] });

    this.ctx.storage.sql.exec(`
      INSERT OR REPLACE INTO snapshots (
        account_name, account_alias, environment, sequence,
        source_timestamp, received_timestamp, connection_state,
        denomination, pnl_json, positions_json, metrics_json, executions_json,
        performance_json, trades_json, orders_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      accountName,
      snapshot.accountAlias,
      snapshot.environment,
      snapshot.sequence,
      snapshot.sourceTimestamp,
      receivedTimestamp,
      snapshot.connectionState,
      snapshot.denomination,
      pnlJson,
      positionsJson,
      metricsJson,
      executionsJson,
      performanceJson,
      tradesJson,
      ordersJson
    );

    if (requestRows[0].account_name !== '*') {
      this.ctx.storage.sql.exec('DELETE FROM refresh_requests WHERE request_id = ?', snapshot.refreshRequestId);
    }

    return {
      success: true,
      sequence: snapshot.sequence,
      receivedTimestamp: receivedTimestamp
    };
  }

  /**
   * Retrieves the current snapshot and evaluates liveness and staleness.
   *
   * @param {number} [staleThresholdSeconds=15]
   * @returns {any}
   */
  async getStatus(accountName, staleThresholdSeconds = 15) {
    const rows = this.ctx.storage.sql.exec(
      "SELECT * FROM snapshots WHERE account_name = ? LIMIT 1",
      accountName
    ).toArray();

    if (rows.length === 0) {
      return {
        status: "No data",
        accountName: null,
        accountAlias: null,
        environment: null,
        stale: true,
        delaySeconds: null,
        sequence: null,
        sourceTimestamp: null,
        receivedTimestamp: null,
        connectionState: "Unknown",
        denomination: "USD",
        pnl: {
          realized: null,
          unrealized: null,
          total: null
        },
        positions: [],
        metrics: {},
        executions: [],
        performance: {},
        trades: [],
        orders: { stats: {}, recent: [] }
      };
    }

    return this.statusFromRow(rows[0], staleThresholdSeconds);
  }

  async listAccounts(staleThresholdSeconds = 15) {
    const rows = this.ctx.storage.sql.exec(
      "SELECT * FROM snapshots ORDER BY account_name LIMIT 100"
    ).toArray();
    return rows.map(row => {
      const status = this.statusFromRow(row, staleThresholdSeconds);
      return {
        accountName: status.accountName,
        accountAlias: status.accountAlias,
        environment: status.environment,
        status: status.status,
        stale: status.stale,
        delaySeconds: status.delaySeconds,
        receivedTimestamp: status.receivedTimestamp,
        sequence: status.sequence,
        positionCount: status.positions.length
      };
    });
  }

  statusFromRow(row, staleThresholdSeconds) {
    const now = Date.now();
    const receivedMs = Date.parse(row.received_timestamp);
    const sourceMs = Date.parse(row.source_timestamp);
    const receiptAge = Number.isFinite(receivedMs) ? Math.max(0, Math.floor((now - receivedMs) / 1000)) : 9999;
    const sourceAge = Number.isFinite(sourceMs) ? Math.max(0, Math.floor((now - sourceMs) / 1000)) : 9999;
    const elapsedSeconds = Math.max(receiptAge, sourceAge);
    const isStale = elapsedSeconds > staleThresholdSeconds;

    let computedStatus = "Live";
    if (row.connection_state === "Disconnected") {
      computedStatus = "Disconnected";
    } else if (isStale) {
      computedStatus = "Delayed";
    } else if (row.connection_state === "Connected") {
      computedStatus = "Live";
    } else {
      computedStatus = row.connection_state; // e.g. "Connecting"
    }

    let parsedPnl = {};
    try {
      parsedPnl = JSON.parse(row.pnl_json);
    } catch (e) {
      parsedPnl = {};
    }

    let parsedPositions = [];
    try {
      parsedPositions = JSON.parse(row.positions_json);
    } catch (e) {
      parsedPositions = [];
    }

    // Consistency guarantee: If account has 0 open positions and unrealized is numeric, it is Flat (unrealized P&L is 0)
    if (parsedPositions.length === 0 && parsedPnl.unrealized !== null && parsedPnl.unrealized !== undefined) {
      parsedPnl.unrealized = 0;
      if (parsedPnl.realized !== null && parsedPnl.realized !== undefined) {
        parsedPnl.total = parsedPnl.realized;
      }
    }

    let parsedMetrics = {};
    try {
      if (row.metrics_json) parsedMetrics = JSON.parse(row.metrics_json);
    } catch (_) {}

    let parsedExecutions = [];
    try {
      if (row.executions_json) parsedExecutions = JSON.parse(row.executions_json);
    } catch (_) {}

    let parsedPerformance = {};
    try {
      if (row.performance_json) parsedPerformance = JSON.parse(row.performance_json);
    } catch (_) {}

    let parsedTrades = [];
    try {
      if (row.trades_json) parsedTrades = JSON.parse(row.trades_json);
    } catch (_) {}

    let parsedOrders = { stats: {}, recent: [] };
    try {
      if (row.orders_json) parsedOrders = JSON.parse(row.orders_json);
    } catch (_) {}

    return {
      status: computedStatus,
      accountName: row.account_name,
      accountAlias: row.account_alias || row.account_name,
      environment: row.environment,
      stale: isStale,
      delaySeconds: elapsedSeconds,
      sequence: Number(row.sequence),
      sourceTimestamp: row.source_timestamp,
      receivedTimestamp: row.received_timestamp,
      connectionState: row.connection_state,
      denomination: row.denomination,
      pnl: parsedPnl,
      positions: parsedPositions,
      metrics: parsedMetrics,
      executions: parsedExecutions,
      performance: parsedPerformance,
      trades: parsedTrades,
      orders: parsedOrders
    };
  }
}
