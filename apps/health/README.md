# Health Worker

The Health app is deployed from `apps/health/worker.js` and serves:

- **`health.gencdogus.net`**: Workout tracking (stored in `GYM_STORAGE` KV), read-only daily Nutrition display (read from `NUTRITION_DB` D1), and the combined Workout + Nutrition monthly Calendar.
- **`health-ingest.gencdogus.net`**: Authenticated machine ingestion endpoint (`Authorization: Bearer <HEALTH_INGEST_TOKEN>`) where Muse posts structured food entries and daily macro targets directly to D1.

The app contains no Workers AI bindings, camera/photo upload, barcode scanning, USDA food search, or in-app food logging. See [`docs/muse-ingest-api.md`](docs/muse-ingest-api.md) for the Muse ingestion contract.

Run the app's tests from the repository root with `npm run test:health`. Build and production deployment are managed by the root GitHub Actions and Terraform workflow.
