/**
 * Schema validation for Trader Ingestion Snapshots
 * Strictly validates fields, enforces numeric integrity, rejects out-of-bounds or malformed data.
 */

const VALID_ENVIRONMENTS = new Set(['SIM', 'LIVE', 'UNKNOWN']);
const VALID_CONNECTION_STATES = new Set(['Connected', 'Connecting', 'Disconnected', 'Unknown']);
const VALID_MARKET_POSITIONS = new Set(['Long', 'Short', 'Flat']);
const MAX_STRING_LENGTH = 64;
const MAX_POSITIONS = 100;
const MAX_FUTURE_DRIFT_MS = 60 * 1000;

function isSafeString(val, maxLength = MAX_STRING_LENGTH) {
  return typeof val === 'string' && val.length > 0 && val.length <= maxLength && !/[\r\n\t]/.test(val);
}

function isFiniteNumber(val) {
  return typeof val === 'number' && Number.isFinite(val);
}

function sanitizeNumberOrNull(val) {
  if (val === null || val === undefined) {
    return null;
  }
  if (isFiniteNumber(val)) {
    return val;
  }
  return undefined; // indicates invalid type
}

/**
 * Validates and sanitizes a complete account snapshot.
 * @param {any} payload Parsed JSON payload
 * @returns {{ valid: boolean, data?: any, error?: string }}
 */
export function validateSnapshot(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { valid: false, error: 'Payload must be a non-empty JSON object' };
  }

  // Account Name
  if (!isSafeString(payload.accountName) || !/^[a-zA-Z0-9_\-\.]+$/.test(payload.accountName)) {
    return { valid: false, error: 'Invalid or missing accountName (must be alphanumeric, max 64 chars)' };
  }

  // Account Alias
  const accountAlias = payload.accountAlias ? String(payload.accountAlias).slice(0, MAX_STRING_LENGTH) : payload.accountName;

  // Environment
  const envUpper = typeof payload.environment === 'string' ? payload.environment.toUpperCase() : '';
  if (!VALID_ENVIRONMENTS.has(envUpper)) {
    return { valid: false, error: 'Invalid environment: must be "SIM", "LIVE", or "UNKNOWN"' };
  }

  // Sequence Number
  if (!Number.isSafeInteger(payload.sequence) || payload.sequence < 1) {
    return { valid: false, error: 'Invalid sequence: must be a positive integer >= 1' };
  }

  // Source Timestamp
  if (typeof payload.sourceTimestamp !== 'string') {
    return { valid: false, error: 'Missing sourceTimestamp ISO string' };
  }
  const parsedSourceTime = Date.parse(payload.sourceTimestamp);
  if (Number.isNaN(parsedSourceTime)) {
    return { valid: false, error: 'Invalid sourceTimestamp format (must be valid ISO 8601)' };
  }
  if (parsedSourceTime > Date.now() + MAX_FUTURE_DRIFT_MS) {
    return { valid: false, error: 'sourceTimestamp is too far in the future' };
  }

  const refreshRequestId = payload.refreshRequestId;
  if (typeof refreshRequestId !== 'string' || !/^[a-f0-9-]{36}$/i.test(refreshRequestId)) {
    return { valid: false, error: 'Snapshot must include a valid on-demand refreshRequestId' };
  }

  // Connection State
  const connState = payload.connectionState || 'Connected';
  if (!VALID_CONNECTION_STATES.has(connState)) {
    return { valid: false, error: `Invalid connectionState: must be one of ${Array.from(VALID_CONNECTION_STATES).join(', ')}` };
  }

  // Denomination
  const denomination = typeof payload.denomination === 'string' && payload.denomination.length > 0 && payload.denomination.length <= 10
    ? payload.denomination.toUpperCase()
    : 'USD';

  // PnL validation: only numeric or null allowed. Never strings or objects.
  const rawPnl = payload.pnl;
  if (!rawPnl || typeof rawPnl !== 'object' || Array.isArray(rawPnl)) {
    return { valid: false, error: 'pnl must be an object' };
  }

  const pnlKeys = ['realized', 'unrealized', 'total'];
  const sanitizedPnl = {};

  for (const key of pnlKeys) {
    const val = sanitizeNumberOrNull(rawPnl[key]);
    if (val === undefined) {
      return { valid: false, error: `pnl.${key} must be a finite number or null` };
    }
    sanitizedPnl[key] = val;
  }

  // Positions validation
  if (!Array.isArray(payload.positions)) {
    return { valid: false, error: 'positions must be an array' };
  }
  if (payload.positions.length > MAX_POSITIONS) {
    return { valid: false, error: `Too many positions (maximum ${MAX_POSITIONS})` };
  }

  const sanitizedPositions = [];
  for (let i = 0; i < payload.positions.length; i++) {
    const pos = payload.positions[i];
    if (!pos || typeof pos !== 'object' || Array.isArray(pos)) {
      return { valid: false, error: `Position at index ${i} must be an object` };
    }

    if (!isSafeString(pos.instrument)) {
      return { valid: false, error: `Position ${i}: instrument must be a non-empty string <= 64 chars` };
    }

    if (!VALID_MARKET_POSITIONS.has(pos.marketPosition)) {
      return { valid: false, error: `Position ${i}: marketPosition must be "Long", "Short", or "Flat"` };
    }

    if (!Number.isInteger(pos.quantity) || pos.quantity < 0) {
      return { valid: false, error: `Position ${i}: quantity must be a non-negative integer` };
    }

    if (pos.marketPosition !== 'Flat' && pos.quantity === 0) {
      return { valid: false, error: `Position ${i}: non-Flat position cannot have quantity 0` };
    }

    if (!isFiniteNumber(pos.averagePrice) || pos.averagePrice < 0) {
      return { valid: false, error: `Position ${i}: averagePrice must be a non-negative finite number` };
    }

    const unrealizedPnL = sanitizeNumberOrNull(pos.unrealizedPnL);
    if (unrealizedPnL === undefined) {
      return { valid: false, error: `Position ${i}: unrealizedPnL must be a finite number or null` };
    }

    sanitizedPositions.push({
      instrument: pos.instrument,
      marketPosition: pos.marketPosition,
      quantity: pos.quantity,
      averagePrice: pos.averagePrice,
      unrealizedPnL: unrealizedPnL
    });
  }

  // Optional rich account metrics
  const sanitizedMetrics = {};
  if (payload.metrics && typeof payload.metrics === 'object' && !Array.isArray(payload.metrics)) {
    const metricKeys = [
      'cashValue', 'netLiquidation', 'buyingPower', 'initialMargin',
      'maintMargin', 'excessMargin', 'trailingMaxDrawdown', 'sodCash',
      'grossRealized', 'commission', 'totalCashBalance', 'cumulativeNetProfit', 'historicalNetCash', 'startingCash'
    ];
    for (const key of metricKeys) {
      const val = sanitizeNumberOrNull(payload.metrics[key]);
      if (val !== undefined) {
        sanitizedMetrics[key] = val;
      }
    }
  }

  // Optional executions array (recent fills)
  const sanitizedExecutions = [];
  if (Array.isArray(payload.executions)) {
    const limit = Math.min(payload.executions.length, 200);
    for (let i = 0; i < limit; i++) {
      const exec = payload.executions[i];
      if (exec && typeof exec === 'object' && !Array.isArray(exec)) {
        if (typeof exec.id === 'string' && typeof exec.time === 'string' && typeof exec.instrument === 'string') {
          sanitizedExecutions.push({
            id: String(exec.id).slice(0, 64),
            time: exec.time,
            instrument: String(exec.instrument).slice(0, 64),
            action: typeof exec.action === 'string' ? exec.action.slice(0, 32) : 'Unknown',
            marketPosition: typeof exec.marketPosition === 'string' ? exec.marketPosition.slice(0, 16) : 'Unknown',
            quantity: Number.isInteger(exec.quantity) && exec.quantity > 0 ? exec.quantity : 1,
            price: isFiniteNumber(exec.price) ? exec.price : 0,
            commission: isFiniteNumber(exec.commission) ? exec.commission : 0
          });
        }
      }
    }
  }

  // Optional performance metrics from NinjaTrader Trade Performance
  const sanitizedPerformance = {};
  if (payload.performance && typeof payload.performance === 'object' && !Array.isArray(payload.performance)) {
    const perfKeys = [
      'winRate', 'profitFactor', 'totalTrades', 'winningTrades', 'losingTrades', 'evenTrades',
      'grossProfit', 'grossLoss', 'netProfit', 'totalCommission', 'averageProfit',
      'largestWinner', 'largestLoser', 'maxConsecutiveWinners', 'maxConsecutiveLosers',
      'longCount', 'longProfit', 'longWinRate', 'shortCount', 'shortProfit', 'shortWinRate'
    ];
    for (const key of perfKeys) {
      const val = sanitizeNumberOrNull(payload.performance[key]);
      if (val !== undefined) {
        sanitizedPerformance[key] = val;
      }
    }
  }

  // Optional round-trip trades from NinjaTrader Trade Performance
  const sanitizedTrades = [];
  if (Array.isArray(payload.trades)) {
    const limit = Math.min(payload.trades.length, 200);
    for (let i = 0; i < limit; i++) {
      const tr = payload.trades[i];
      if (tr && typeof tr === 'object' && !Array.isArray(tr)) {
        sanitizedTrades.push({
          tradeNum: Number.isInteger(tr.tradeNum) ? tr.tradeNum : (i + 1),
          instrument: typeof tr.instrument === 'string' ? tr.instrument.slice(0, 64) : 'Unknown',
          direction: typeof tr.direction === 'string' ? tr.direction.slice(0, 16) : 'Unknown',
          entryTime: typeof tr.entryTime === 'string' ? tr.entryTime : new Date().toISOString(),
          exitTime: typeof tr.exitTime === 'string' ? tr.exitTime : new Date().toISOString(),
          entryPrice: isFiniteNumber(tr.entryPrice) ? tr.entryPrice : 0,
          exitPrice: isFiniteNumber(tr.exitPrice) ? tr.exitPrice : 0,
          quantity: Number.isInteger(tr.quantity) && tr.quantity > 0 ? tr.quantity : 1,
          netPnl: isFiniteNumber(tr.netPnl) ? tr.netPnl : 0,
          commission: isFiniteNumber(tr.commission) ? tr.commission : 0,
          mae: isFiniteNumber(tr.mae) ? tr.mae : 0,
          mfe: isFiniteNumber(tr.mfe) ? tr.mfe : 0
        });
      }
    }
  }

  // Optional orders data from NinjaTrader Orders tab
  const sanitizedOrders = { stats: {}, recent: [] };
  if (payload.orders && typeof payload.orders === 'object' && !Array.isArray(payload.orders)) {
    if (payload.orders.stats && typeof payload.orders.stats === 'object') {
      const statKeys = ['totalOrders', 'filledStops', 'filledTargets', 'workingOrders', 'workingStops', 'workingTargets', 'cancelledOrders'];
      for (const k of statKeys) {
        const v = sanitizeNumberOrNull(payload.orders.stats[k]);
        if (v !== undefined) sanitizedOrders.stats[k] = v;
      }
    }
    if (Array.isArray(payload.orders.recent)) {
      const limit = Math.min(payload.orders.recent.length, 100);
      for (let i = 0; i < limit; i++) {
        const o = payload.orders.recent[i];
        if (o && typeof o === 'object') {
          sanitizedOrders.recent.push({
            id: typeof o.id === 'string' ? o.id.slice(0, 64) : String(i + 1),
            name: typeof o.name === 'string' ? o.name.slice(0, 64) : 'Order',
            time: typeof o.time === 'string' ? o.time : new Date().toISOString(),
            instrument: typeof o.instrument === 'string' ? o.instrument.slice(0, 64) : 'Unknown',
            action: typeof o.action === 'string' ? o.action.slice(0, 32) : 'Unknown',
            orderType: typeof o.orderType === 'string' ? o.orderType.slice(0, 32) : 'Unknown',
            state: typeof o.state === 'string' ? o.state.slice(0, 32) : 'Unknown',
            quantity: Number.isInteger(o.quantity) ? o.quantity : 1,
            filled: Number.isInteger(o.filled) ? o.filled : 0,
            avgFillPrice: isFiniteNumber(o.avgFillPrice) ? o.avgFillPrice : 0,
            limitPrice: isFiniteNumber(o.limitPrice) ? o.limitPrice : 0,
            stopPrice: isFiniteNumber(o.stopPrice) ? o.stopPrice : 0
          });
        }
      }
    }
  }


  // Optional daily P&L map {"YYYY-MM-DD": number}
  const sanitizedDailyPnL = {};
  if (payload.dailyPnL && typeof payload.dailyPnL === 'object' && !Array.isArray(payload.dailyPnL)) {
    for (const [dateStr, val] of Object.entries(payload.dailyPnL)) {
      if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        const num = sanitizeNumberOrNull(val);
        if (num !== null && num !== undefined) {
          sanitizedDailyPnL[dateStr] = num;
        }
      }
    }
  }

  return {
    valid: true,
    data: {
      accountName: payload.accountName,
      accountAlias: accountAlias,
      environment: envUpper,
      sequence: payload.sequence,
      refreshRequestId,
      sourceTimestamp: new Date(parsedSourceTime).toISOString(),
      connectionState: connState,
      denomination: denomination,
      pnl: sanitizedPnl,
      positions: sanitizedPositions,
      metrics: sanitizedMetrics,
      executions: sanitizedExecutions,
      performance: sanitizedPerformance,
      trades: sanitizedTrades,
      orders: sanitizedOrders,
      dailyPnL: sanitizedDailyPnL,

    }
  };
}
