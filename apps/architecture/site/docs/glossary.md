# Architecture glossary

| Term | Plain-language definition |
|---|---|
| Authoritative DNS | The official record set for a domain. |
| Binding | A named connection configured for Worker code to access a Cloudflare resource. |
| Cloudflare edge | Cloudflare's global network where proxied requests can be received and processed. |
| DNS-only | A DNS answer that points directly to its target; the HTTP request does not pass through Cloudflare's proxy. |
| DNSSEC | DNS signing that lets validating resolvers check answers are authentic. |
| Edge | The network boundary closest to a visitor where traffic is received. |
| Origin | A separate web server behind a proxy. A Workers Static Assets site need not have a conventional origin. |
| Proxy / proxied DNS record | Cloudflare receives the web request before forwarding or serving it. |
| Registrar | The domain registration provider that manages the domain's registration and renewal. |
| Recursive resolver | A DNS server that finds the authoritative answer for a user's device. |
| Static asset | A file like HTML, CSS, JavaScript, image, or font that is served without a per-request database operation. |
| Worker | Server-side code that runs in Cloudflare's Workers runtime for a request or event. |
| Versioned asset manifest | The list that maps public paths to the asset files bundled in a particular deployment. |
