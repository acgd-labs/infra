# Journal Worker

The Journal app is deployed from `apps/journal/worker.js` and the modules under `apps/journal/src/`. The same source tree contains schema/authentication tests and the read-only NinjaTrader connector source. The connector posts to `https://journal-ingest.gencdogus.net/api/ingest`; its local secret must be installed through the protected client configuration process and must never be committed.

The `TraderAccountDO` Durable Object class and `TRADER_DO` binding name are legacy Cloudflare state identifiers retained for the existing namespace. That namespace is already attached to `gencdogus-journal`; the old `gencdogus-trader` Worker and `trader-ingest.gencdogus.net` hostname are not deployed. Do not use Wrangler or a standalone app-repository workflow to deploy Journal; root Terraform owns its Worker code, service binding, custom domains, and secrets.

Run Journal tests from the repository root with `npm run test:journal`. Run the NinjaTrader compile script only on a workstation with the NinjaTrader 8 assemblies installed.
