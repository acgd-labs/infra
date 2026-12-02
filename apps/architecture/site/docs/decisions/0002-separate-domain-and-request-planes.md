# ADR-002: Separate domain control from visitor requests

- **Status:** accepted
- **Date:** 2026-11-12
- **Context:** Domain registration, DNS resolution, and HTTP request handling are easy to conflate during onboarding.
- **Decision:** Document registrar/authoritative DNS as the domain control plane, and browser-to-edge traffic as the request plane. The registrar is not a runtime dependency for each page request.
- **Consequences:** Nameserver and DNSSEC incidents can be diagnosed separately from Worker and asset errors. Diagrams show DNS lookup before the browser connects to the edge.
- **Revisit when:** No change expected; this is a responsibility boundary rather than a product choice.

See [How Cloudflare DNS works](https://developers.cloudflare.com/fundamentals/concepts/how-cloudflare-works/) and [proxy status](https://developers.cloudflare.com/dns/proxy-status/).
