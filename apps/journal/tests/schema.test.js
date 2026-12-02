import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateSnapshot } from '../src/schema.js';

describe('Snapshot Schema Validation', () => {
  const sampleValid = {
    accountName: 'APEX123',
    accountAlias: 'APEX123',
    environment: 'UNKNOWN',
    sequence: 1,
    refreshRequestId: '00000000-0000-4000-8000-000000000001',
    sourceTimestamp: new Date().toISOString(),
    connectionState: 'Connected',
    denomination: 'USD',
    pnl: {
      realized: 150.25,
      unrealized: -50.00,
      total: 100.25
    },
    positions: [
      {
        instrument: 'NQ 12-26',
        marketPosition: 'Long',
        quantity: 1,
        averagePrice: 20850.50,
        unrealizedPnL: -50.00
      }
    ]
  };

  it('validates a complete, well-formed snapshot', () => {
    const res = validateSnapshot(sampleValid);
    assert.equal(res.valid, true);
    assert.equal(res.data.accountName, 'APEX123');
    assert.equal(res.data.sequence, 1);
    assert.equal(res.data.positions.length, 1);
  });

  it('validates an explicit flat state with empty positions', () => {
    const flatSnapshot = { ...sampleValid, positions: [] };
    const res = validateSnapshot(flatSnapshot);
    assert.equal(res.valid, true);
    assert.deepEqual(res.data.positions, []);
  });

  it('allows null P&L values for unsupported fields and does not coerce to zero', () => {
    const nullPnlSnapshot = {
      ...sampleValid,
      pnl: {
        realized: null,
        unrealized: null,
        total: null
      }
    };
    const res = validateSnapshot(nullPnlSnapshot);
    assert.equal(res.valid, true);
    assert.equal(res.data.pnl.realized, null);
    assert.equal(res.data.pnl.unrealized, null);
    assert.equal(res.data.pnl.total, null);
    assert.deepEqual(Object.keys(res.data.pnl), ['realized', 'unrealized', 'total']);
  });

  it('rejects missing or non-alphanumeric accountName', () => {
    assert.equal(validateSnapshot({ ...sampleValid, accountName: '' }).valid, false);
    assert.equal(validateSnapshot({ ...sampleValid, accountName: 'Sim Account!' }).valid, false);
    assert.equal(validateSnapshot({ ...sampleValid, accountName: null }).valid, false);
  });

  it('rejects invalid environment values', () => {
    assert.equal(validateSnapshot({ ...sampleValid, environment: 'DEMO' }).valid, false);
    assert.equal(validateSnapshot({ ...sampleValid, environment: '' }).valid, false);
  });

  it('rejects non-integer or non-positive sequence numbers', () => {
    assert.equal(validateSnapshot({ ...sampleValid, sequence: 0 }).valid, false);
    assert.equal(validateSnapshot({ ...sampleValid, sequence: -5 }).valid, false);
    assert.equal(validateSnapshot({ ...sampleValid, sequence: 1.5 }).valid, false);
    assert.equal(validateSnapshot({ ...sampleValid, sequence: '1' }).valid, false);
  });

  it('rejects invalid timestamps or timestamps far in the future', () => {
    assert.equal(validateSnapshot({ ...sampleValid, sourceTimestamp: 'not-a-date' }).valid, false);
    const futureDate = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 minutes ahead
    assert.equal(validateSnapshot({ ...sampleValid, sourceTimestamp: futureDate }).valid, false);
  });

  it('rejects non-numeric string values inside pnl object', () => {
    const badPnl = {
      ...sampleValid,
      pnl: {
        ...sampleValid.pnl,
        realized: '150.25' // string instead of number
      }
    };
    const res = validateSnapshot(badPnl);
    assert.equal(res.valid, false);
    assert.match(res.error, /pnl\.realized must be a finite number or null/);
  });

  it('rejects NaN or Infinity in pnl fields', () => {
    const badPnl = {
      ...sampleValid,
      pnl: {
        ...sampleValid.pnl,
        unrealized: NaN
      }
    };
    assert.equal(validateSnapshot(badPnl).valid, false);
  });

  it('rejects invalid position properties', () => {
    // Missing instrument
    assert.equal(validateSnapshot({
      ...sampleValid,
      positions: [{ instrument: '', marketPosition: 'Long', quantity: 1, averagePrice: 100, unrealizedPnL: 0 }]
    }).valid, false);

    // Invalid direction
    assert.equal(validateSnapshot({
      ...sampleValid,
      positions: [{ instrument: 'NQ', marketPosition: 'Hold', quantity: 1, averagePrice: 100, unrealizedPnL: 0 }]
    }).valid, false);

    // Negative quantity
    assert.equal(validateSnapshot({
      ...sampleValid,
      positions: [{ instrument: 'NQ', marketPosition: 'Long', quantity: -1, averagePrice: 100, unrealizedPnL: 0 }]
    }).valid, false);

    // Non-flat with quantity 0
    assert.equal(validateSnapshot({
      ...sampleValid,
      positions: [{ instrument: 'NQ', marketPosition: 'Long', quantity: 0, averagePrice: 100, unrealizedPnL: 0 }]
    }).valid, false);
  });
});
