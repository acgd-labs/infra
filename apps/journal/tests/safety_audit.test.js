import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const traderDir = path.resolve(__dirname, '..');

describe('Security & Read-Only Safety Audit', () => {
  it('NinjaTrader AddOn contains ZERO order-changing, strategy-executing, or position-modifying calls', () => {
    const csFile = path.join(traderDir, 'ninjatrader', 'TraderSnapshotAddOn.cs');
    const csContent = fs.readFileSync(csFile, 'utf8');

    // Forbidden method calls on Account / Order / Strategy
    const forbiddenPatterns = [
      /CreateOrder\s*\(/i,
      /SubmitOrder\s*\(/i,
      /\.Change\s*\(/i,
      /ChangeOrder\s*\(/i,
      /CancelOrder\s*\(/i,
      /\.Cancel\s*\(/i,
      /Flatten\s*\(/i,
      /CloseStrategy\s*\(/i,
      /ClosePosition\s*\(/i,
      /ResetSimulationAccount\s*\(/i,
      /StartStrategy\s*\(/i,
      /StopStrategy\s*\(/i,
      /\.Strategies\s*\./i
    ];

    for (const pattern of forbiddenPatterns) {
      assert.equal(
        pattern.test(csContent),
        false,
        `Violated read-only safety: found forbidden pattern ${pattern} in TraderSnapshotAddOn.cs`
      );
    }
  });

  it('NinjaTrader AddOn NEVER logs secrets, tokens, or financial balances to the output window', () => {
    const csFile = path.join(traderDir, 'ninjatrader', 'TraderSnapshotAddOn.cs');
    const csContent = fs.readFileSync(csFile, 'utf8');

    // Should not log secrets
    assert.equal(/LogMessage\(.*_config\.IngestSecret/i.test(csContent), false);
    assert.equal(/LogMessage\(.*_config\.AccessClientSecret/i.test(csContent), false);
    assert.equal(/LogMessage\(.*fullPayload/i.test(csContent), false);
    assert.equal(/LogMessage\(.*jsonPayload/i.test(csContent), false);
  });

  it('Worker code never logs machine credentials or client secrets', () => {
    const workerFile = path.join(traderDir, 'worker.js');
    const workerContent = fs.readFileSync(workerFile, 'utf8');
    const authFile = path.join(traderDir, 'src', 'auth.js');
    const authContent = fs.readFileSync(authFile, 'utf8');

    assert.equal(/console\.log\(.*INGEST_SECRET/i.test(workerContent), false);
    assert.equal(/console\.log\(.*rawBody/i.test(workerContent), false);
    assert.equal(/console\.log\(.*parsedJson/i.test(workerContent), false);
    assert.equal(/console\.log\(.*token/i.test(authContent), false);
  });

  it('All read and status responses explicitly set Cache-Control: no-store', () => {
    const workerFile = path.join(traderDir, 'worker.js');
    const workerContent = fs.readFileSync(workerFile, 'utf8');

    assert.ok(workerContent.includes('"Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate"'));
  });
});
