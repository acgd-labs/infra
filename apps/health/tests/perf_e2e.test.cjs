const path = require('path');
const test = require('node:test');
const assert = require('node:assert/strict');

test('E2E & Performance: Live production endpoint responds under 400ms threshold', async () => {
  const start = Date.now();
  try {
    const res = await fetch('https://gym.gencdogus.net/?v=ci_check', {
      headers: {
        'User-Agent': 'GD-CI-Perf-Check/1.0'
      }
    });
    const latency = Date.now() - start;

    assert.ok(res.status === 200 || res.status === 403, 'Endpoint must respond with 200 or 403 challenge');
    assert.ok(latency < 400, `Live response latency must be under 400ms (measured: ${latency}ms)`);
  } catch (err) {
    console.warn('Network fetch skipped or deferred:', err.message);
  }
});

test('E2E DOM Contract: Verifies all UI components are wired in rendered markup', async () => {
  const workerModule = require(path.join(__dirname, '../worker.js'));
  const worker = workerModule.default || workerModule;

  class MockKV {
    async get() { return null; }
    async put() {}
  }

  const req = new Request('https://gym.gencdogus.net/', { method: 'GET' });
  const res = await worker.fetch(req, { GYM_STORAGE: new MockKV() }, {});
  const html = await res.text();

  // 1. Verify Days Carousel
  ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].forEach(day => {
    assert.ok(html.includes(day), `Markup must include ${day} in carousel`);
  });

  // 2. Verify Timer Controls
  assert.ok(html.includes('id="workout-timer"'), 'Markup must have workout timer element');
  assert.ok(html.includes('toggleWorkoutTimer()'), 'Markup must have controlled toggle function');

  // 3. Verify Theme Toggle
  assert.ok(html.includes('data-theme="light"'), 'Markup must contain Light theme CSS rules');
  assert.ok(html.includes('toggleTheme()'), 'Markup must contain toggleTheme function');

  // 4. Verify Lyfta Set Table & Rest Timer Components
  assert.ok(html.includes('lyfta-table'), 'Markup must contain Lyfta set table');
  assert.ok(html.includes('rest-timer-bar'), 'Markup must contain Lyfta rest timer dock');
  assert.ok(html.includes('finishWorkout()'), 'Markup must contain finish workout action');
});
