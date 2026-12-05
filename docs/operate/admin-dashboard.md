---
type: task
audience: [operator]
---

# Admin Dashboard

The in-app view of the backend's health and metrics, for the staff who run it.

::: tip Mechanism here, domain on its module page
The panels, the refresh behaviour and the metric definitions are here. What the `observability` **module** is — its five reads, the shapes it assembles, and why it is built to be deleted — is on [its module page](../modules/observability.md) and [The dashboard](../modules/observability-dashboard.md).
:::

Route: `/:locale/admin`. Requires a signed-in user who can `read` `ObservabilitySnapshot` — anyone else is redirected Home by the route's
`meta.access: 'auth'` and `meta.can`, not by a check inside the component. See
[Sitemap & Access Control](../understand/sitemap.md).

It is the one screen that reads the API's **operational** surface rather than a domain one, which
is why it lives in its own module and talks to `/observability/*` instead of to a resource.

## What it shows

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 45, 'rankSpacing': 55}}}%%
flowchart LR
    API["API<br/>/observability/*"] --> C["useAdminObservability()"]
    C --> KPI["Overview tab<br/>KPI cards"]
    C --> AUDIT["Audit Log tab<br/>filterable table"]

    KPI --> K1["status · database · uptime · requests"]
    KPI --> K2["errors · error rate · latency p50 / p95"]
    AUDIT --> A1["actor · action · outcome · since · until"]

    classDef api fill:#dbeafe,stroke:#2563eb,color:#111827;
    classDef comp fill:#ede9fe,stroke:#7c3aed,color:#111827;
    classDef view fill:#dcfce7,stroke:#16a34a,color:#111827;
    class API api;
    class C comp;
    class KPI,AUDIT,K1,K2,A1 view;
```

### Overview tab

Eight KPI cards, fetched live:

```text
┌─────────────┐ ┌──────────────┐ ┌──────────┐ ┌──────────────┐
│  API Status │ │   Database   │ │  Uptime  │ │  Requests    │
│     ok      │ │  connected   │ │  1h 30m  │ │    1042      │
└─────────────┘ └──────────────┘ └──────────┘ └──────────────┘
┌─────────────┐ ┌──────────────┐ ┌──────────┐ ┌──────────────┐
│   Errors    │ │  Error Rate  │ │ Lat. p50 │ │  Lat. p95    │
│     12      │ │    1.2%      │ │  18ms    │ │    85ms      │
└─────────────┘ └──────────────┘ └──────────┘ └──────────────┘
```

Below the cards, a **Totals** card lists the counts other modules add (accounts, products low on stock,
units reserved), one row each. A count the backend could not read says "Unavailable"; a build with none
shows no card. See [the module page](../modules/observability.md).

Then the cards read off the health answer:

- **Jobs**: every scheduled job's last success, or "Never succeeded", with its last error under it in
  amber. A job that never ran is not listed, so an empty card says "No scheduled run recorded yet", not
  "all fine". On the demo stack the job lever records nothing, so the card stays empty there.
- **Events to deliver**: the outbox now, two numbers. _Waiting_ is events still to deliver, retries
  included. _Given up_ (amber above zero) is events parked after their last attempt; they wait for an
  operator, and this page acts on none. An older server sends no outbox, and then there is no card.
- **System info** also carries the database commands and errors counters and the requests in flight.

### Audit Log tab

Audit events with optional filters — **actor** (user id), **action** (dot-notation string),
**outcome** (success / failure), **since** and **until** (ISO-8601: after `since`, up to `until`, to the minute). Rendered as a colour-coded table with
truncated request and trace ids; hover for the full value.

The trace id is the useful one: it is the same id the API reports to Tempo, so a row here is a
starting point for a distributed trace rather than a dead end.

## Files

| File                                                               | Role                                                      |
| ------------------------------------------------------------------ | --------------------------------------------------------- |
| `src/modules/observability/views/Admin.vue`                        | Tab shell (Overview + Audit Log)                          |
| `src/modules/observability/composables/use-admin-observability.ts` | Fetches health, metrics and audit; exposes reactive state |
| `src/modules/observability/types.ts`                               | View-model types (`AdminKpiCard`, `AdminAuditFilters`)    |
