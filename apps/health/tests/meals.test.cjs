const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');

const workerModule = require(path.join(__dirname, '../worker.js'));
const worker = workerModule.default || workerModule;

const VALID_TOKEN = 'muse-test-ingest-token-0123456789abcdef0123456789';

class MockD1 {
  constructor() {
    this.entries = new Map();
    this.targets = null;
    this.schemaInitialized = false;
  }

  _execute(sql, params) {
    if (sql.startsWith('CREATE TABLE') || sql.startsWith('CREATE INDEX')) {
      this.schemaInitialized = true;
      return { success: true, results: [] };
    }
    if (sql.startsWith('INSERT INTO nutrition_entries')) {
      const [
        id, date, meal, name, amount_label, grams,
        calories, protein, carbs, fat, note, source, logged_at, created_at
      ] = params;
      this.entries.set(id, {
        id, date, meal, name, amount_label, grams,
        calories, protein, carbs, fat, note, source, logged_at, created_at
      });
      return { success: true };
    }
    if (sql.startsWith('INSERT INTO nutrition_targets')) {
      const [calories, protein, carbs, fat, updated_at] = params;
      this.targets = { id: 1, calories, protein, carbs, fat, updated_at };
      return { success: true };
    }
    if (sql.includes('FROM nutrition_targets')) {
      return { first: this.targets };
    }
    if (sql.includes('FROM nutrition_entries WHERE date = ?')) {
      const date = params[0];
      const results = [...this.entries.values()]
        .filter(row => row.date === date)
        .sort((a, b) => String(a.logged_at).localeCompare(String(b.logged_at)));
      return { results };
    }
    if (sql.includes('FROM nutrition_entries WHERE date LIKE ?')) {
      const prefix = String(params[0] || '').replace('%', '');
      const results = [...this.entries.values()]
        .filter(row => row.date.startsWith(prefix))
        .sort((a, b) => a.date.localeCompare(b.date) || String(a.logged_at).localeCompare(String(b.logged_at)));
      return { results };
    }
    throw new Error('Unhandled SQL in MockD1: ' + sql);
  }

  prepare(sql) {
    const db = this;
    const stmt = {
      sql,
      params: [],
      bind(...args) {
        this.params = args;
        return this;
      },
      async first() {
        return db._execute(this.sql, this.params).first || null;
      },
      async all() {
        return { results: db._execute(this.sql, this.params).results || [] };
      },
      async run() {
        return db._execute(this.sql, this.params);
      }
    };
    return stmt;
  }

  async batch(statements) {
    return statements.map(stmt => this._execute(stmt.sql, stmt.params));
  }
}

test('Muse Ingest Security: fails closed when token missing or invalid', async () => {
  const db = new MockD1();

  // Unconfigured token -> 503
  const unconfigured = await worker.fetch(new Request('https://health-ingest.gencdogus.net/api/health'), {
    NUTRITION_DB: db
  }, {});
  assert.equal(unconfigured.status, 503);

  // Wrong token -> 401
  const unauthorized = await worker.fetch(new Request('https://health-ingest.gencdogus.net/api/entries', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer wrong-token',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ name: 'Greek yogurt', calories: 100, protein: 18, carbs: 7, fat: 0 })
  }), { NUTRITION_DB: db, HEALTH_INGEST_TOKEN: VALID_TOKEN }, {});
  assert.equal(unauthorized.status, 401);

  // Wrong token on workers.dev ingest host -> 401 (never serves HTML)
  const workersDevUnauth = await worker.fetch(new Request('https://gencdogus-health.example.workers.dev/'), {
    NUTRITION_DB: db,
    HEALTH_INGEST_TOKEN: VALID_TOKEN,
    WORKERS_DEV_INGEST_HOST: 'gencdogus-health.example.workers.dev'
  }, {});
  assert.equal(workersDevUnauth.status, 401);

  // Authorized health check on workers.dev ingest host -> 200 (also tolerates trailing newline in stored secret)
  const workersDevHealth = await worker.fetch(new Request('https://gencdogus-health.example.workers.dev/api/health', {
    headers: { Authorization: `Bearer ${VALID_TOKEN}` }
  }), {
    NUTRITION_DB: db,
    HEALTH_INGEST_TOKEN: `${VALID_TOKEN}\n`,
    WORKERS_DEV_INGEST_HOST: 'gencdogus-health.example.workers.dev'
  }, {});
  assert.equal(workersDevHealth.status, 200);

  // Non-JSON -> 415
  const wrongType = await worker.fetch(new Request('https://health-ingest.gencdogus.net/api/entries', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${VALID_TOKEN}`,
      'Content-Type': 'text/plain'
    },
    body: 'hello'
  }), { NUTRITION_DB: db, HEALTH_INGEST_TOKEN: VALID_TOKEN }, {});
  assert.equal(wrongType.status, 415);
});

test('Muse Ingest API: POST /api/entries stores structured food in D1 and reflects immediately on GET /api/meals/day', async () => {
  const db = new MockD1();
  const env = { NUTRITION_DB: db, HEALTH_INGEST_TOKEN: VALID_TOKEN };

  const postRes = await worker.fetch(new Request('https://health-ingest.gencdogus.net/api/entries', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${VALID_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      date: '2026-12-01',
      meal: 'Breakfast',
      name: 'Kirkland nonfat Greek yogurt',
      grams: 170,
      calories: 100,
      protein: 18,
      carbs: 7,
      fat: 0
    })
  }), env, {});

  assert.equal(postRes.status, 201);
  assert.equal(db.schemaInitialized, true);
  const postData = await postRes.json();
  assert.equal(postData.ok, true);
  assert.equal(postData.inserted.length, 1);
  assert.equal(postData.inserted[0].amountLabel, '170 g');
  assert.equal(postData.day.totals.calories, 100);
  assert.equal(postData.day.totals.protein, 18);

  // Muse posts a second multi-item meal batch
  const batchRes = await worker.fetch(new Request('https://health-ingest.gencdogus.net/api/entries', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${VALID_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      date: '2026-12-01',
      entries: [
        {
          id: 'lunch-chicken-1',
          meal: 'Lunch',
          name: 'Grilled chicken breast',
          amount_label: '200 g cooked',
          grams: 200,
          calories: 330,
          protein: 62,
          carbs: 0,
          fat: 7.2
        },
        {
          id: 'lunch-rice-1',
          meal: 'Lunch',
          name: 'White rice, cooked',
          grams: 180,
          calories: 234,
          protein: 4.8,
          carbs: 50.6,
          fat: 0.5
        }
      ]
    })
  }), env, {});

  assert.equal(batchRes.status, 201);
  const batchData = await batchRes.json();
  assert.equal(batchData.inserted.length, 2);
  assert.equal(batchData.day.entries.length, 3);
  assert.equal(batchData.day.totals.calories, 664);
  assert.equal(batchData.day.totals.protein, 84.8);

  // Idempotent retry with same id updates without duplicating
  const retryRes = await worker.fetch(new Request('https://health-ingest.gencdogus.net/api/entries', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${VALID_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      id: 'lunch-chicken-1',
      date: '2026-12-01',
      meal: 'Lunch',
      name: 'Grilled chicken breast',
      grams: 210,
      calories: 347,
      protein: 65,
      carbs: 0,
      fat: 7.5
    })
  }), env, {});
  assert.equal(retryRes.status, 201);
  const retryData = await retryRes.json();
  assert.equal(retryData.day.entries.length, 3);
  assert.equal(retryData.day.totals.calories, 681);

  // Public Health app reads the exact same D1 rows immediately
  const dayRes = await worker.fetch(new Request('https://health.gencdogus.net/api/meals/day?date=2026-12-01'), env, {});
  assert.equal(dayRes.status, 200);
  assert.match(dayRes.headers.get('cache-control'), /no-store/);
  const dayData = await dayRes.json();
  assert.equal(dayData.success, true);
  assert.equal(dayData.day.entries.length, 3);
  assert.equal(dayData.day.totals.calories, 681);
  assert.equal(dayData.day.targets.calories, 2013);
  assert.equal(dayData.day.targets.protein, 174);
  assert.equal(dayData.day.targets.carbs, 216);
  assert.equal(dayData.day.targets.fat, 46);

  // Muse can also query current day totals on the ingest host
  const ingestRead = await worker.fetch(new Request('https://health-ingest.gencdogus.net/api/entries?date=2026-12-01', {
    headers: { Authorization: `Bearer ${VALID_TOKEN}` }
  }), env, {});
  assert.equal(ingestRead.status, 200);
  const ingestReadData = await ingestRead.json();
  assert.equal(ingestReadData.day.totals.calories, 681);
});

test('Muse Ingest API: PUT /api/targets updates daily macro targets and validates input', async () => {
  const db = new MockD1();
  const env = { NUTRITION_DB: db, HEALTH_INGEST_TOKEN: VALID_TOKEN };

  const badRes = await worker.fetch(new Request('https://health-ingest.gencdogus.net/api/targets', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${VALID_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ calories: -100, protein: 174, carbs: 216, fat: 46 })
  }), env, {});
  assert.equal(badRes.status, 400);

  const okRes = await worker.fetch(new Request('https://health-ingest.gencdogus.net/api/targets', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${VALID_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ calories: 2200, protein: 185, carbs: 230, fat: 55 })
  }), env, {});
  assert.equal(okRes.status, 200);

  const dayRes = await worker.fetch(new Request('https://health.gencdogus.net/api/meals/day?date=2026-12-01'), env, {});
  const dayData = await dayRes.json();
  assert.deepEqual(dayData.day.targets, { calories: 2200, protein: 185, carbs: 230, fat: 55 });
});

test('Public Health App: nutrition is strictly display-only and removes legacy AI/scanner/search/water/supplement routes', async () => {
  const env = { NUTRITION_DB: new MockD1(), HEALTH_INGEST_TOKEN: VALID_TOKEN };

  for (const [method, endpoint] of [
    ['POST', '/api/meals/entry'],
    ['PATCH', '/api/meals/entry'],
    ['DELETE', '/api/meals/entry?date=2026-12-01&id=1'],
    ['POST', '/api/meals/photo'],
    ['POST', '/api/meals/chat'],
    ['POST', '/api/meals/water'],
    ['POST', '/api/meals/supplement'],
    ['POST', '/api/meals/saved-foods']
  ]) {
    const res = await worker.fetch(new Request(`https://health.gencdogus.net${endpoint}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: method === 'DELETE' ? undefined : JSON.stringify({})
    }), env, {});
    assert.equal(res.status, 405, `${method} ${endpoint} must be rejected as display-only`);
  }

  for (const endpoint of ['/api/meals/barcode?code=3017624010701', '/api/meals/foods/search?q=rice', '/api/meals/recents']) {
    const res = await worker.fetch(new Request(`https://health.gencdogus.net${endpoint}`), env, {});
    assert.equal(res.status, 404, `GET ${endpoint} must be removed`);
  }
});

test('Display-Only Nutrition UI Contract: preserves theme, workouts, and calendar while removing logging, scanner, water, supplements, and AI', async () => {
  const res = await worker.fetch(new Request('https://health.gencdogus.net/', {
    headers: { 'cf-access-authenticated-user-email': 'owner@gencdogus.net' }
  }), { NUTRITION_DB: new MockD1() }, {});
  assert.equal(res.status, 200);
  const html = await res.text();

  // Preserved theme, fonts, and tabs
  assert.ok(html.includes('--bg: #101114;'), 'Must preserve GD Labs dark color scheme');
  assert.ok(html.includes('--accent: #22c55e;'), 'Must preserve GD Labs green accent');
  assert.ok(html.includes('"SF Pro Display"'), 'Must preserve GD Labs font stack');
  assert.ok(html.includes('id="tab-btn-workout"'), 'Must keep Workout tab');
  assert.ok(html.includes('id="tab-btn-meals"'), 'Must keep Meals & Nutrition tab');
  assert.ok(html.includes('id="tab-btn-calendar"'), 'Must keep Calendar tab');
  assert.ok(html.includes('switchHealthTab('), 'Must keep tab switcher');

  // Display-only nutrition controls
  assert.ok(html.includes('id="meals-date-display"'), 'Must render date navigator');
  assert.ok(html.includes('id="meals-targets-grid"'), 'Must render daily macro targets grid');
  assert.ok(html.includes('id="meals-hero-calories"'), 'Must render calorie summary hero');
  assert.ok(html.includes('id="meals-list-container"'), 'Must render read-only meal groups');
  assert.ok(html.includes('id="meals-refresh-btn"'), 'Must include manual refresh trigger');

  // Removed interactive logging, camera, scanner, search, water, supplements, and AI
  assert.ok(!html.includes('ai.gencdogus.net'), 'Must remove all AI navigation links');
  assert.ok(!html.includes('barcode-scanner'), 'Must remove barcode scanner library');
  assert.ok(!html.includes('food-barcode-input'), 'Must remove barcode input');
  assert.ok(!html.includes('food-photo-input'), 'Must remove camera/photo upload');
  assert.ok(!html.includes('food-database-query'), 'Must remove USDA food search');
  assert.ok(!html.includes('meals-chat-log'), 'Must remove nutrition assistant chat');
  assert.ok(!html.includes('meals-water-total'), 'Must remove water intake tracking');
  assert.ok(!html.includes('meals-supp-grid'), 'Must remove supplements tracking');
  assert.ok(!html.includes('meal-del-btn'), 'Must remove in-app entry deletion');
  assert.ok(!html.includes('meal-move-select'), 'Must remove in-app meal reassignment');
});
