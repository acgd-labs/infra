# ADR-003: Add data services only for defined product needs

- **Status:** accepted as a design rule
- **Date:** 2026-11-12
- **Context:** No records, uploads, background jobs, or coordinated state are described in this repository.
- **Decision:** Keep D1, R2, KV, Queues, and Durable Objects as optional Worker bindings. Choose a service after defining data shape, query patterns, consistency, retention, and access rules.
- **Consequences:** The static baseline has fewer permissions and failure modes. New features must identify their data lifecycle and preview/production separation before binding a production resource.
- **Revisit when:** A product requirement identifies durable state, object storage, asynchronous work, or per-entity coordination.
