# Muse Nutrition Ingest API

The `gencdogus-health` Worker exposes a dedicated, token-authenticated ingestion endpoint for Muse at:

- **Primary (for automated HTTP clients like Muse):** **`https://gencdogus-health.<your-subdomain>.workers.dev`** (same `workers.dev` ingest pattern as `gencdogus-finance`, bypassing zone-level Bot Fight Mode while strictly enforcing Bearer token authentication)
- **Custom domain alias:** `https://health-ingest.gencdogus.net`

Muse interprets meals/photos, calculates exact portions and macros, and POSTs finished JSON entries to this host. Entries are written directly to Cloudflare D1 (`NUTRITION_DB`) and appear on **`https://health.gencdogus.net`** within seconds—no Terraform run or redeployment is ever needed to send data.

## Authentication

Every request to `https://gencdogus-health.<your-subdomain>.workers.dev` must include:

```http
Authorization: Bearer <HEALTH_INGEST_TOKEN>
```

The token is configured once as the GitHub Actions secret `HEALTH_INGEST_TOKEN` (bound by Terraform as a `secret_text` binding on `gencdogus-health`) and shared with Muse.

## Endpoints

### `GET /api/health`
Verifies authentication and D1 readiness.

### `POST /api/entries` (alias `POST /api/entry`)
Logs a single food item or a batch of items for a meal. Providing an optional `id` makes retries idempotent (`ON CONFLICT(id) DO UPDATE`).

**Single entry example:**
```json
{
  "date": "2026-12-01",
  "meal": "Snack",
  "name": "Kirkland nonfat Greek yogurt",
  "grams": 170,
  "amount_label": "170 g",
  "calories": 100,
  "protein": 18,
  "carbs": 7,
  "fat": 0,
  "note": "Optional short note"
}
```

**Batch meal example:**
```json
{
  "date": "2026-12-01",
  "entries": [
    {
      "meal": "Lunch",
      "name": "Grilled chicken breast",
      "grams": 200,
      "calories": 330,
      "protein": 62,
      "carbs": 0,
      "fat": 7.2
    },
    {
      "meal": "Lunch",
      "name": "Cooked white rice",
      "grams": 180,
      "calories": 234,
      "protein": 4.8,
      "carbs": 50.6,
      "fat": 0.5
    }
  ]
}
```

**Field rules:**
- `date`: `YYYY-MM-DD` (optional; defaults to current UTC date)
- `meal`: `"Breakfast"`, `"Lunch"`, `"Dinner"`, or `"Snack"` (case-insensitive; defaults to `"Snack"`)
- `name`: required string (1–160 chars)
- `grams`: optional nonnegative number
- `amount_label` (or `amountLabel`): optional string (auto-filled as `"<grams> g"` if omitted)
- `calories`, `protein`, `carbs`, `fat`: required nonnegative numbers
- `id`: optional idempotency key (`[A-Za-z0-9._:-]`, max 120 chars; UUID generated if omitted)
- `logged_at`: optional ISO-8601 timestamp (defaults to request time)

**Response (`201 Created`):**
Returns `{ ok: true, inserted: [...], day: { date, entries, totals, targets, lastUpdated } }`.

### `GET /api/entries?date=YYYY-MM-DD`
Returns `{ ok: true, day: { date, entries, totals, targets, lastUpdated } }` so Muse can check what has already been logged and how many calories/macros remain for the day.

### `PUT /api/targets`
Updates daily macro targets stored in D1 (defaults are `2013` kcal, `174` g protein, `216` g carbs, `46` g fat):

```json
{
  "calories": 2013,
  "protein": 174,
  "carbs": 216,
  "fat": 46
}
```
