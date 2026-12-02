# GD Labs Cloudflare platform

This repository is the source of truth for the GD Labs Cloudflare application code and infrastructure. Each Worker source lives under `apps/`; Terraform owns its Cloudflare script, bindings, custom domains, DNS records, Access configuration, KV namespaces, and deployments. Worker bundles are generated from source before Terraform runs and are never checked in.

## Application map

| Product | Source | Worker and hostname | Main dependencies |
| --- | --- | --- | --- |
| Landing | `apps/landing/worker.js` | `gencdogus-landing` · `gencdogus.net` | None |
| Architecture | `apps/architecture/site/` | `gencdogus-architecture` · `architecture.gencdogus.net` | Static assets |
| Journal | `apps/journal/` | `gencdogus-journal` · `journal.gencdogus.net` | Existing SQLite Durable Object; `journal-ingest.gencdogus.net` for authenticated machine ingestion |
| Health | `apps/health/` | `gencdogus-health` · `health.gencdogus.net`, `health-ingest.gencdogus.net` | `GYM_STORAGE` KV (workouts), `NUTRITION_DB` D1 (Muse-ingested nutrition) |
| Finance | `apps/finance/` | `gencdogus-finance` · `finance.gencdogus.net`, `finance-ingest.gencdogus.net` | `FINANCE_DATA` KV |

`apps/shared/logo.js` is the single shared logo source used by Landing, Journal, and Finance, and `apps/shared/ui.js` provides the shared 30-rule UX/UI foundation documented in [ADR-004](apps/architecture/site/docs/decisions/0004-ui-ux-standards.md). Architecture files are authored in `apps/architecture/site` and served directly as static assets. AI integration (`gencdogus-ai` and Health Workers AI) and the Admin console (`gencdogus-admin`) have been retired; Muse sends finished nutrition macros over HTTPS directly to `health-ingest.gencdogus.net`.

```mermaid
flowchart LR
  Visitor((Visitor)) --> Edge[Cloudflare DNS, TLS, Access]
  Edge --> Landing[gencdogus-landing]
  Edge --> Architecture[gencdogus-architecture]
  Edge --> Journal[gencdogus-journal]
  Edge --> Health[gencdogus-health]
  Edge --> Finance[gencdogus-finance]
  Desktop[NinjaTrader connector] -->|secret-authenticated HTTPS| JournalIngest[journal-ingest hostname]
  JournalIngest --> Journal
  Muse[Muse agent] -->|Bearer token HTTPS| HealthIngest[health-ingest hostname]
  HealthIngest --> Health
  Health --> GymKV[(GYM_STORAGE)]
  Health --> NutritionD1[(NUTRITION_DB D1)]
  Finance --> FinanceKV[(FINANCE_DATA)]
  Journal --> JournalDO[(Existing SQLite Durable Object)]
```

The Durable Object's `TraderAccountDO` class and `TRADER_DO` binding name remain as compatibility identifiers because they carry existing persistent state. The namespace is already attached to `gencdogus-journal` and is managed by its existing namespace ID. The old `gencdogus-trader` Worker is retired and is not part of the active architecture.

## Local configuration (`terraform.tfvars`)

Account-specific identifiers (Cloudflare Account ID, Zone ID, root domain, owner email, KV/Durable Object/Access IDs, and DKIM key) are kept out of Git:

1. Copy `terraform.tfvars.example` to `terraform.tfvars` *(gitignored)* and fill in your real values locally.
2. For GitHub Actions (`workflow_dispatch`), store the contents of `terraform.tfvars` in the `TERRAFORM_TFVARS` repository secret.

## Build and test

Node.js 22 and the pinned Wrangler 4.160.0 build dependency are used in GitHub Actions. Wrangler runs in dry-run mode only to bundle and validate local sources; it does not publish Workers.

```sh
cp terraform.tfvars.example terraform.tfvars   # fill in real values locally
npm ci
npm test
npm run build:workers
terraform fmt -check -recursive
terraform init -input=false
terraform validate -no-color
terraform plan -input=false -no-color
```

Health, Journal, and Finance tests run locally against the consolidated Worker sources. Finance, Landing, and Journal/Health module graphs are also compiled as part of `npm run build:workers`.

Terraform reads generated bundles from `.build/`. That folder is ignored by Git and recreated by CI before `terraform validate` / `terraform plan`. The Architecture Worker consumes its canonical static source directory directly. Do not run `wrangler deploy`, `cf deploy`, or Cloudflare Git-based builds for these production Workers; GitHub Actions is the deployment path and applies the Terraform plan only when a manual run explicitly sets `apply=true`.

## Terraform ownership

Terraform manages:

- Five Worker scripts, versions/deployments, and eight Worker custom domains (including Journal, Finance, and Health ingestion hostnames).
- Both KV namespaces (`GYM_STORAGE`, `FINANCE_DATA`), the `gencdogus-health-nutrition` D1 database (`NUTRITION_DB`), and their Worker bindings.
- Seven independent DNS records: `www`, Domain Connect, three mail exchangers, DKIM, and SPF. The Worker-created AAAA records are owned by the matching Worker custom-domain resources and are not duplicated as DNS resources.
- Four Cloudflare Access applications (`finance`, `journal`, `app_launcher`, `preview_urls`) and the three reusable Access policies they reference.
- The Journal Durable Object namespace binding (`TRADER_DO`).

Cloudflare currently has no Queues, Pages projects, or R2 buckets enabled for this account. The HCP Terraform workspace `dg_labs/infra-cloudflare` stores state only (local execution mode); GitHub Actions runs Terraform locally and holds the workspace lock.

Some existing Worker secrets and settings are inherited from their deployed versions. `JOURNAL_INGEST_SECRET` and `HEALTH_INGEST_TOKEN` are supplied to the Journal and Health script bindings from GitHub Actions secrets. Terraform marks them sensitive; never put secrets or `terraform.tfvars` in source files, logs, or plan summaries.

## DNS and Access boundaries

Worker custom domains create and own their service-routing DNS. Do not declare a second Terraform DNS record for those hostnames. The seven independent DNS records are managed by `cloudflare_dns_record.independent`.

The Journal app is protected by Access; the separate `journal-ingest` hostname uses the Worker-side ingest secret and does not add an Access login requirement for the NinjaTrader client.

## Repository workflow

- **Public CI (`.github/workflows/ci.yml`):** Pushes to `main` and pull requests run app tests, local Worker builds, `terraform fmt -check`, and offline `terraform validate` (`-backend=false`) — requiring zero secrets.
- **Manual Plan & Apply (`.github/workflows/terraform-plan.yml`):** Triggered exclusively via `workflow_dispatch` (defaults to plan-only; `apply=true` applies the exact plan artifact created in that run).

Configure these GitHub Actions secrets for manual Terraform runs:

- `CLOUDFLARE_API_TOKEN`: Cloudflare token used by Terraform plan and manual apply (Workers, KV, D1, DNS, and Access permissions).
- `TF_API_TOKEN`: HCP Terraform workspace token.
- `TERRAFORM_TFVARS`: Contents of your local `terraform.tfvars` file.
- `JOURNAL_INGEST_SECRET` and `HEALTH_INGEST_TOKEN`: Optional sensitive Worker secrets.
