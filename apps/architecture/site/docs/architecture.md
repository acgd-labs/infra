# GDLabs Cloudflare architecture

> **Status: proposed reference architecture.** This repository was empty when work began. The diagrams below describe a clear, deployable starting point, not a claim that an application or Cloudflare Worker is already running.

![Cloudflare reference architecture diagram](architecture.svg)

## 1. Executive summary

Start with a static web experience served by **Cloudflare Workers Static Assets**. The browser downloads versioned HTML, CSS, JavaScript, and image files from Cloudflare's network. Introduce Worker code only for routes that need server-side behavior. Bind a data service only when a product feature needs that kind of data.

This gives GDLabs three understandable paths:

1. **Configure the domain:** registrar and authoritative DNS keep ownership and name resolution clear.
2. **Serve a visitor:** DNS locates the edge; the browser makes an HTTPS request; Cloudflare serves a static asset or invokes a configured Worker route.
3. **Release a change:** GitHub source becomes a validated, versioned deployment.

The first release has no mandatory database, origin server, queue, login provider, or external API. Those are not missing pieces: they are intentionally absent until a requirement calls for them.

## 2. What we know, and what remains to verify

| Topic | Evidence available | How this blueprint treats it |
|---|---|---|
| Domain | The setup conversation reports that `gencdogus.net` transferred from GoDaddy and appeared active in Cloudflare. | Registrar ownership is shown in the control plane. Confirm current account state before launch. |
| Nameservers | The conversation reports Cloudflare nameservers; an earlier DNS lookup still showed GoDaddy nameservers while the change was in progress. | Delegation must be checked against current authoritative answers. |
| Web records | The onboarding scan showed GoDaddy parking IPs and `www` CNAME; no mail records appeared in that scan. | No production site origin is assumed. Recheck records and email needs before changing them. |
| Security | A checklist was provided, but the conversation does not confirm every setting was changed. | Security boxes are marked **verify**. A registrar transfer does not enable all edge protections. |
| Application | No application source, runtime, data model, or product requirements were present in this repository. | Static-first reference design; app-specific components are optional. |

This distinction matters: a domain can be registered at Cloudflare while its DNS records still point to a parking service. The architecture should be connected to a real app only after its hostname, build, and traffic behavior are known.

## 3. System context

### People and external systems

| Actor / system | Responsibility |
|---|---|
| Visitor | Opens the application in a browser and receives the web experience. |
| Developer | Changes source, reviews it, and promotes a release. |
| GitHub | Stores source history and can trigger the build/release process when connected. |
| Cloudflare Registrar | Holds domain registration and renewal settings. It does not process each page request. |
| Cloudflare DNS | Publishes authoritative DNS records and, when configured, DNSSEC signatures. |
| Cloudflare edge | Receives proxied web traffic and applies the enabled network and application controls. |
| Workers Static Assets | Serves the deployed static bundle from Cloudflare's network. |
| Worker route handler (optional) | Executes request-specific server logic for configured dynamic routes. |

```mermaid
flowchart LR
  visitor([Visitor]) -->|HTTPS| app[Cloudflare-hosted GDLabs experience]
  developer([Developer]) -->|reviewed changes| github[GitHub repository]
  github --> release[Build and release]
  release --> app
  registrar[Cloudflare Registrar] -. registration control .-> dns[Cloudflare DNS]
  dns -. hostname answers .-> visitor
  optional[(Optional data services)] -. explicit bindings .-> app
```

### Architecture boundary

**Inside the proposed application boundary:** static assets, a Worker handler if dynamic routes are added, and explicitly configured bindings.

**Outside it:** registrar functions, authoritative DNS, recursive resolvers, browser behavior, and GitHub. Cloudflare edge security and caching are platform controls around the app boundary; they complement application authorization and input validation.

## 4. Three planes

### A. Domain control plane

```mermaid
flowchart LR
  reg[Registrar account] -->|delegation and renewal| auth[Authoritative DNS zone]
  auth -->|signed answers when enabled| resolver[Recursive resolver]
  resolver -->|address answer| browser[Browser]
```

- The **registrar** is where the registration and renewal are managed.
- **Authoritative DNS** answers for the zone. A proxied web record returns Cloudflare edge addresses; a DNS-only record resolves directly to its target.
- **DNSSEC** lets validating resolvers verify DNS data. Enable it only after checking that the published DS information matches the signing zone.
- DNS lookup happens before the browser connects. Neither the registrar nor the resolver is a hop in every HTTP request.

### B. Visitor request plane

```mermaid
sequenceDiagram
  autonumber
  participant B as Browser
  participant R as Recursive resolver
  participant D as Cloudflare DNS
  participant E as Cloudflare edge
  participant A as Static asset network
  participant W as Worker handler (optional)
  participant S as Bound service (optional)
  B->>R: Resolve app hostname
  R->>D: Ask for authoritative answer
  D-->>R: Cloudflare edge address for proxied web record
  R-->>B: Return address
  B->>E: HTTPS request
  Note over E: TLS and only the edge controls enabled for this zone
  alt Path matches a deployed static asset
    E->>A: Resolve path in the release asset manifest
    A-->>B: Return versioned file
  else Dynamic route is configured
    E->>W: Invoke route handler
    opt Handler needs application data
      W->>S: Call a specific binding
      S-->>W: Return result
    end
    W-->>B: Return response
  end
```

In the simplest Workers Static Assets setup, a matching file can be served without running Worker code. A route handler is useful for an API, server rendering, request validation, or another explicitly dynamic behavior. An app should not run code for every path unless that behavior is needed.

### C. Delivery plane

```mermaid
flowchart LR
  change[Developer change] --> review[Review / merge]
  review --> source[GitHub source]
  source --> build[Build and checks]
  build --> preview[Preview release]
  preview -->|promote| version[Versioned Worker and asset manifest]
  version --> rollout[Production traffic rollout]
  rollout --> edge[Cloudflare network]
  edge -. revert code version .-> version
```

The source version, Worker code, and asset manifest should be traceable as one release. Test preview behavior before production. A code rollback does not undo changes to persistent data, so later schema changes need their own backwards-compatible migration plan.

## 5. Component catalogue

| Component | Responsibility | Data / interface | Required initially? |
|---|---|---|---|
| Browser UI | Present the product and collect user actions. | HTTPS, HTML, CSS, JavaScript, SVG/images. | Yes |
| Workers Static Assets | Deliver the static build and bind files to a deployment version. | Path-to-file asset manifest. | Yes |
| Worker handler | Enforce server-side application rules and return API or rendered responses. | HTTP request/response; environment bindings. | No |
| D1 | Relational records and SQL queries. | SQL through a Worker binding. | No; add for relational product data. |
| R2 | Durable object storage for uploads or generated files. | Object keys and object bodies. | No; add for file features. |
| KV | Read-heavy key/value configuration or cache-like data where its consistency model fits. | Key/value binding. | No; do not use as a relational database. |
| Queues | Asynchronous jobs that can be retried independently of a visitor request. | Producer and consumer messages. | No; add for concrete background work. |
| Durable Objects | Coordinate state for a named entity with serialized access. | Object ID and per-object storage. | No; add for live rooms, coordination, or similar needs. |
| Logs / traces / analytics | Diagnose runtime behavior and observe traffic. | Structured operational signals. | Configure before production; respect data minimization. |

### Optional data extension

```mermaid
flowchart TB
  request[HTTP request] --> worker[Worker route handler]
  worker -->|relational records| d1[(D1)]
  worker -->|file objects| r2[(R2)]
  worker -->|small read-heavy values| kv[(KV)]
  worker -->|enqueue asynchronous work| queue[[Queues]]
  queue --> consumer[Queue consumer Worker]
```

Choose one or more only after a feature defines the data shape, consistency, retention, and access policy. For example, an upload feature may use R2 for file bodies and D1 for searchable metadata; R2 alone is not a relational query engine.

## 6. Environments and data separation

| Environment | Purpose | Domain / routing | Data policy |
|---|---|---|---|
| Local | Fast iteration and layout/runtime feedback. | Local development URL. | Synthetic fixtures; no production secrets. |
| Preview | Validate a reviewed change in a release-like environment. | Per-branch or temporary preview address. | Separate test bindings or explicitly isolated test data. |
| Production | Serve real users. | Chosen application hostname on Cloudflare. | Production bindings; least-privilege secrets; backups and data operations documented. |

If the first release is static, environments can be differentiated by deployed asset version and hostname; there is no reason to create databases yet. When persistent storage is introduced, create preview/test resources deliberately instead of accidentally pointing previews at production.

## 7. Security and trust boundaries

### Trust boundaries

1. **Public browser → edge:** treat every request as untrusted. TLS encrypts transport; it does not authenticate application users.
2. **Edge → Worker:** route selection and security rules need to be configured; proxying must be enabled for a DNS record to pass HTTP traffic through Cloudflare's edge.
3. **Worker → binding:** grant only needed resource bindings and operations. Validate inputs and authorize access in application code.
4. **Build system → production:** protect repository write permissions and deployment credentials. Never commit secrets into assets or source.
5. **DNS administration:** restrict account access and review changes to records, nameservers, and DNSSEC.

### Baseline controls

- Serve the app over HTTPS. For a separate origin, choose the SSL/TLS mode to match the origin certificate; do not select strict validation until that certificate is valid and reachable.
- Proxy the web records that should receive Cloudflare edge protection. Keep email and domain-verification records DNS-only.
- Confirm DNSSEC state, zone signing, and DS publication before relying on DNSSEC.
- Enable only security features that match the product and plan; inspect events and test user impact before tightening challenges or blocks.
- Keep secrets in Worker secret storage and server-only bindings. A value in static JavaScript is public.
- Use server-side authorization for private data. Edge WAF and bot challenges are not authorization.
- Minimize logs and exclude passwords, tokens, and sensitive personal data.
- Use separate preview resources for stateful features.

### Security ownership map

| Control | Owner / location | What to verify |
|---|---|---|
| Domain lock and renewal | Registrar | Domain is in the expected account; renewal/contact are valid. |
| Nameserver delegation | Registrar + DNS zone | Parent delegation matches the active Cloudflare assigned nameservers. |
| DNSSEC | DNS zone + registrar DS | DNSSEC validates end to end; no stale DS record. |
| Proxy status | DNS zone | Web records are proxied when the edge is intended to handle HTTP. |
| TLS | Cloudflare edge and, if present, origin | Browser certificate is valid; edge-to-origin mode matches origin. |
| Request rules | Cloudflare security settings | Current rules are enabled, scoped, and reviewed for false positives. |
| Application permissions | Worker code and data service | Every private operation checks the user's authorization. |
| Secrets | Worker environment | No production secret is present in Git or the asset bundle. |

## 8. Failure modes and recovery

| Symptom | Likely boundary | First check | Recovery direction |
|---|---|---|---|
| Domain resolves to parking page | DNS target / hosting | Inspect current A, AAAA, and CNAME records and the app's deployment hostname. | Point the web record to the intended hosting target; preserve email/verification records. |
| Site does not resolve after nameserver change | Registrar delegation / DNS propagation | Query authoritative nameservers and confirm the assigned pair. | Correct delegation at registrar; allow resolver caches to expire. |
| DNSSEC validation failure / SERVFAIL | DS and DNS zone mismatch | Compare parent DS with the active zone's signing key and status. | Correct or remove stale DS before re-enabling signing; validate with an independent resolver. |
| HTTPS certificate warning | Edge TLS or origin TLS | Determine whether the browser-edge certificate or edge-origin TLS failed. | Fix the certificate at the failing boundary; use strict mode only with a valid origin cert. |
| Cloudflare 52x response | Edge-to-origin path, if an origin is used | Read the specific diagnostic code and inspect origin health/firewall/certificate. | Restore origin connectivity or correct TLS; a static-assets-only app has no traditional origin to repair. |
| 403 or challenge loop | Security rule or app authorization | Inspect response branding, security events, Ray ID, and app logs. | Adjust the matching rule or application policy with a narrow change; retest legitimate access. |
| Missing asset after release | Deployment manifest / path | Check built file path, case, and the deployed version's asset manifest. | Fix the build/path and deploy a complete matching version. |
| Dynamic route fails while assets work | Worker route or binding | Check route configuration, runtime logs, binding name, and secret availability. | Repair route/binding/config; keep static paths working where possible. |
| Preview mutates production data | Environment separation | Inspect preview bindings and credentials immediately. | Disable the preview path, isolate resources, assess affected records, rotate exposed credentials if needed. |

## 9. Scale and evolution path

```mermaid
flowchart LR
  v0[0 · Visual/static site] --> v1[1 · Worker API]
  v1 --> v2[2 · Purpose-fit storage]
  v2 --> v3[3 · Async jobs / coordination]
  v3 --> v4[4 · Measured optimization]
  v0 -. only if required .-> v2
  v1 -. real-time coordination .-> v3
```

**Stage 0 — Static foundation:** deliver the interface and explain the architecture. Confirm domain and TLS configuration. No backend state.

**Stage 1 — Dynamic behavior:** add Worker code for a clear server-side responsibility such as an API, validation, or request-specific rendering.

**Stage 2 — Persistent data:** choose D1, R2, KV, or another service based on query shape, consistency, size, and retention—not because a diagram has a database box.

**Stage 3 — Asynchronous or coordinated workflows:** add Queues for independent background jobs or Durable Objects when per-entity coordination is needed.

**Stage 4 — Optimize with evidence:** use request traces, analytics, and performance measurements to decide on caching and resource changes.

## 10. Architecture decisions

| ID | Decision | Rationale | Revisit when |
|---|---|---|---|
| ADR-001 | Use Workers Static Assets as the initial hosting foundation. | Cloudflare recommends Workers for new websites; static files can be served without running Worker code. | A chosen framework or rendering requirement changes the deployment shape. |
| ADR-002 | Do not add a data service to the baseline. | No product data requirements exist in the source repository. | A product feature needs durable state, uploads, jobs, or coordination. |
| ADR-003 | Treat registrar, DNS, and visitor request processing as separate planes. | They have different responsibilities and failure modes; registrar is not a request hop. | No change; this is a conceptual boundary. |
| ADR-004 | Mark security controls as verify-until-confirmed. | Earlier guidance did not establish that each control was enabled or appropriate. | The Cloudflare account settings have been inspected and recorded. |
| ADR-005 | Use Markdown/Mermaid plus a standalone SVG and visual HTML guide. | The architecture stays reviewable in source control and understandable in a browser or presentation. | A formal design-system or diagram export requirement is added. |

## 11. Glossary

| Term | Plain-language meaning |
|---|---|
| Registrar | Company/account that manages the domain registration and renewal. |
| Authoritative DNS | The source of truth for DNS records in a domain zone. |
| Recursive resolver | The DNS service that looks up answers for a user's device. |
| Proxied record | A web DNS record that sends HTTP/HTTPS traffic through Cloudflare's network. |
| DNS-only record | A DNS record that resolves to its target without Cloudflare proxying the web request. |
| Edge | Cloudflare's distributed network locations that receive proxied traffic near users. |
| Worker | Server-side JavaScript/TypeScript code that runs in response to configured requests or events. |
| Static asset | A file such as HTML, CSS, JavaScript, image, or font delivered as part of a deployed version. |
| Binding | A named, configured connection from Worker code to a Cloudflare resource. |
| Origin | A separate server to which a proxy forwards requests. Workers Static Assets can serve files without a traditional origin server. |
| DNSSEC | Cryptographic signatures that let resolvers check DNS answers were not altered. |
| Asset manifest | The mapping of paths to files included in a deployed Worker version. |

## 12. Validation checklist for a real launch

- [ ] Confirm the repo has the actual product source and a selected build/runtime.
- [ ] Confirm the production hostname and expected Worker/custom-domain route.
- [ ] Confirm current registrar status and nameserver delegation.
- [ ] Review A/AAAA/CNAME, MX, TXT, and verification records before changing DNS.
- [ ] Verify which web records are proxied and which must remain DNS-only.
- [ ] Verify DNSSEC and DS status from both Cloudflare and the registrar.
- [ ] Verify browser-facing TLS; verify origin TLS only if an external origin is used.
- [ ] Confirm security rules do not block normal product usage.
- [ ] Add only the data bindings required by the product and isolate preview resources.
- [ ] Confirm a release and rollback path with logs that contain no secrets.

## Sources

- [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/)
- [Proxy status](https://developers.cloudflare.com/dns/proxy-status/)
- [How Cloudflare DNS works](https://developers.cloudflare.com/fundamentals/concepts/how-cloudflare-works/)
- [Cloudflare Registrar](https://developers.cloudflare.com/registrar/)
