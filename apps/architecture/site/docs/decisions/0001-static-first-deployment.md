# ADR-001: Static-first Cloudflare deployment

- **Status:** accepted as the proposed first-release baseline
- **Date:** 2026-11-12
- **Context:** The repository started with no application code, runtime, user flow, or data model. A deployable baseline is needed without guessing backend requirements.
- **Decision:** Start with Workers Static Assets. Add Worker request handling only for paths that require dynamic behavior.
- **Consequences:** Content and UI can deploy without an app server or database. Dynamic functionality must be intentionally designed and routed. Release versions need a matching asset manifest.
- **Revisit when:** The product needs server rendering, authenticated APIs, or request-specific logic that changes the build/deployment shape.

Cloudflare's current guidance recommends Workers for new sites and documents static assets as versioned files served through Cloudflare's network. See [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/).
