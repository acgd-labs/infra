const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');

// Load Worker module
const workerModule = require(path.join(__dirname, '../worker.js'));
const worker = workerModule.default || workerModule;

// Mock KV Storage implementation
class MockKV {
  constructor() {
    this.store = new Map();
  }
  async get(key) {
    return this.store.get(key) || null;
  }
  async put(key, value) {
    this.store.set(key, String(value));
  }
  async list({ prefix } = {}) {
    const keys = [];
    for (const k of this.store.keys()) {
      if (!prefix || k.startsWith(prefix)) keys.push({ name: k });
    }
    return { keys };
  }
}

test('Integration: GET /api/workouts returns empty array on initial state', async () => {
  const env = { GYM_STORAGE: new MockKV() };
  const req = new Request('https://gym.gencdogus.net/api/workouts', { method: 'GET' });
  const res = await worker.fetch(req, env, {});

  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'application/json');
  const data = await res.json();
  assert.deepEqual(data, []);
});

test('Integration: POST /api/workouts calculates volume and persists in KV', async () => {
  const env = { GYM_STORAGE: new MockKV() };
  const payload = {
    title: 'Monday Push Test',
    exercises: [
      {
        name: 'Machine Incline Press',
        sets: [
          { weight: 80, actualReps: 12, completed: true },
          { weight: 85, actualReps: 10, completed: true }
        ]
      }
    ]
  };

  const postReq = new Request('https://gym.gencdogus.net/api/workouts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const postRes = await worker.fetch(postReq, env, {});
  assert.equal(postRes.status, 200);
  const postData = await postRes.json();
  assert.equal(postData.success, true);
  assert.equal(postData.workout.totalVolume, 80 * 12 + 85 * 10); // 960 + 850 = 1810

  // Verify retrieval
  const getReq = new Request('https://gym.gencdogus.net/api/workouts', { method: 'GET' });
  const getRes = await worker.fetch(getReq, env, {});
  const list = await getRes.json();
  assert.equal(list.length, 1);
  assert.equal(list[0].title, 'Monday Push Test');
  assert.equal(list[0].totalVolume, 1810);
});

test('Integration: Workout history keeps separate dates and updates a same-day session', async () => {
  const env = { GYM_STORAGE: new MockKV() };
  const post = async payload => worker.fetch(new Request('https://health.gencdogus.net/api/workouts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }), env, {});

  const workout = (date, day, weight) => ({
    date, day, user: 'owner@gencdogus.net',
    exercises: [{ sets: [{ weight, actualReps: 10, completed: true }] }]
  });
  await post(workout('2026-11-10', 2, 10));
  await post(workout('2026-11-11', 3, 20));
  await post(workout('2026-11-10', 2, 30));

  const res = await worker.fetch(new Request('https://health.gencdogus.net/api/workouts'), env, {});
  const list = await res.json();
  assert.equal(list.length, 2);
  assert.equal(list.find(item => item.date === '2026-11-10').totalVolume, 300);
  assert.equal(list.find(item => item.date === '2026-11-11').totalVolume, 200);
});

test('Integration: GET / serves HTML with security and cache-busting headers', async () => {
  const env = { GYM_STORAGE: new MockKV() };
  const req = new Request('https://gym.gencdogus.net/', {
    method: 'GET',
    headers: { 'cf-access-authenticated-user-email': 'owner@gencdogus.net' }
  });

  const res = await worker.fetch(req, env, {});
  assert.equal(res.status, 200);
  assert.ok(res.headers.get('content-type').includes('text/html'));
  assert.equal(res.headers.get('cache-control'), 'no-cache, no-store, must-revalidate');

  const html = await res.text();
  assert.ok(html.includes('GD Gym'), 'HTML must include app title');
  assert.ok(html.includes('owner@gencdogus.net'), 'HTML must reflect authenticated Zero Trust user');
  assert.ok(html.includes('Toggle Theme'), 'HTML must include theme toggle');
  assert.ok(html.includes('@media (min-width: 900px)'), 'Desktop screens must use the wider Health layout');
  assert.ok(html.includes('max-width: min(100%, 1480px)'), 'Desktop Health content must not keep the phone-only width cap');
  for (const app of ['gencdogus.net/', 'health.gencdogus.net/', 'finance.gencdogus.net/', 'architecture.gencdogus.net/']) {
    assert.ok(html.includes(`https://${app}`), `Health header must include the ${app} app link`);
  }
  assert.ok(!html.includes('ai.gencdogus.net'), 'Retired AI app link must not appear in Health header');
  assert.ok(!html.includes('journal.gencdogus.net'), 'Retired Journal app link must not appear in Health header');
  assert.ok(html.includes('&#127947; Workout'), 'Workout tab icon must render from a valid HTML entity');
  assert.ok(html.includes('&#129367; Meals &amp; Nutrition'), 'Meals tab icon must render from a valid HTML entity');
  assert.ok(!html.includes('&#8226;'), 'Workout details must not expose escaped bullet entities as text');
  assert.ok(!html.includes('architecture-tab-link'), 'Architecture should appear only once in the shared app navigation');
});

test('Workout progress restore uses the same week-scoped key as autosave and guards empty completion', async () => {
  const env = { GYM_STORAGE: new MockKV() };
  const req = new Request('https://health.gencdogus.net/', {
    headers: { 'cf-access-authenticated-user-email': 'owner@gencdogus.net' }
  });
  const res = await worker.fetch(req, env, {});
  const html = await res.text();

  assert.ok(html.includes("safeStorage.getItem('gd_day_state_' + currentStateKey) || safeStorage.getItem('gd_day_state_' + dayKey)"),
    'Reload must read the week-scoped autosave key, with a legacy key fallback');
  assert.ok(html.includes("const stateStorageKey = 'gd_day_state_' + workoutStateKey(dayKey)"),
    'Autosave and reload must use the same state key');
  assert.ok(html.includes('Complete at least one set before saving this workout.'),
    'A stale empty session must not overwrite a workout as completed');
});

test('Security: /api/auth/send-pin rejects outsiders and accepts @gencdogus.net', async () => {
  const env = { GYM_STORAGE: new MockKV() };

  // Reject outsider
  const badReq = new Request('https://gym.gencdogus.net/api/auth/send-pin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'attacker@gmail.com' })
  });
  const badRes = await worker.fetch(badReq, env, {});
  assert.equal(badRes.status, 403);

  // Accept valid domain
  const goodReq = new Request('https://gym.gencdogus.net/api/auth/send-pin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'owner@gencdogus.net' })
  });
  const goodRes = await worker.fetch(goodReq, env, {});
  assert.equal(goodRes.status, 200);
  const data = await goodRes.json();
  assert.equal(data.success, true);
  // Verify PIN is NEVER exposed in response
  assert.equal(data.pin, undefined);
});

test('Security: /api/auth/verify-pin rejects wrong PINs with 401 Unauthorized', async () => {
  const env = { GYM_STORAGE: new MockKV() };

  const req = new Request('https://gym.gencdogus.net/api/auth/verify-pin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'owner@gencdogus.net', pin: '000000' })
  });
  const res = await worker.fetch(req, env, {});
  assert.equal(res.status, 401);
});


test('Integration: GET /api/schedule returns default schedule on clean state', async () => {
  const env = { GYM_STORAGE: new MockKV() };
  const req = new Request('https://gym.gencdogus.net/api/schedule', { method: 'GET' });
  const res = await worker.fetch(req, env, {});

  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.deepEqual(data.mapping, { 1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 0: '0' });
});

test('Integration: POST /api/schedule persists shifted schedule in KV', async () => {
  const env = { GYM_STORAGE: new MockKV() };
  const shiftedMapping = { 1: '0', 2: '1', 3: '2', 4: '3', 5: '4', 6: '5', 0: '6' };
  const postReq = new Request('https://gym.gencdogus.net/api/schedule', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ mapping: shiftedMapping })
  });
  const postRes = await worker.fetch(postReq, env, {});
  assert.equal(postRes.status, 200);

  // Now GET /api/schedule
  const getReq = new Request('https://gym.gencdogus.net/api/schedule', { method: 'GET' });
  const getRes = await worker.fetch(getReq, env, {});
  const data = await getRes.json();
  assert.deepEqual(data.mapping, shiftedMapping);
});


test('Calendar API: GET /api/meals/month returns D1 month activity', async () => {
  const rows = [
    {
      id: 'entry-1',
      date: '2026-10-22',
      meal: 'Lunch',
      name: 'Kirkland nonfat Greek yogurt',
      amount_label: '170 g',
      grams: 170,
      calories: 100,
      protein: 18,
      carbs: 7,
      fat: 0,
      note: null,
      source: 'muse',
      logged_at: '2026-10-22T17:00:00.000Z',
      created_at: '2026-10-22T17:00:00.000Z'
    }
  ];
  const mockDb = {
    prepare(sql) {
      let params = [];
      return {
        bind(...args) { params = args; return this; },
        async first() { return null; },
        async all() {
          if (sql.includes('WHERE date LIKE ?')) {
            const prefix = String(params[0] || '').replace('%', '');
            return { results: rows.filter(r => r.date.startsWith(prefix)) };
          }
          return { results: [] };
        },
        async run() { return { success: true }; }
      };
    },
    async batch(stmts) { return stmts.map(() => ({ success: true })); }
  };
  const env = { GYM_STORAGE: new MockKV(), NUTRITION_DB: mockDb };
  const req = new Request('http://localhost/api/meals/month?year=2026&month=10');
  const res = await worker.fetch(req, env);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.ok(data.monthData['2026-10-22'], 'Must include D1 nutrition activity for October 2026');
  assert.equal(data.monthData['2026-10-22'].totals.calories, 100);
  assert.equal(data.monthData['2026-10-22'].totals.protein, 18);
});

test('Calendar UI Contract: Rendered HTML includes Calendar tab, grid, and modal', async () => {
  const env = { GYM_STORAGE: new MockKV() };
  const req = new Request('http://localhost/', {
    headers: { 'cf-access-authenticated-user-email': 'owner@gencdogus.net' }
  });
  const res = await worker.fetch(req, env);
  const html = await res.text();
  assert.ok(html.includes('id="tab-btn-calendar"'), 'Must include Calendar tab button');
  assert.ok(html.includes('id="calendar-view"'), 'Must include Calendar view pane');
  assert.ok(html.includes('id="healthCalendarGrid"'), 'Must include Calendar grid container');
  assert.ok(html.includes('id="dayDetailModal"'), 'Must include Day Detail Modal matching Trading Journal blueprint');
  assert.ok(html.includes('cal-filter-pills'), 'Must include activity filter pills');
});
