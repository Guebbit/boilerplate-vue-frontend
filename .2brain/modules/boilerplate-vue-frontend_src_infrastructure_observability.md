---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/infrastructure/observability/
files: 2
updated: 2026-12-29T05:18:43.750533+00:00
---

# src/infrastructure/observability/

## Purpose

This module adds optional frontend telemetry to the app. It wraps two back-ends: Grafana Faro for errors, tracing and web-vitals, and Umami for product analytics. Both sit behind one API. Each is opt-in through environment variables and gated on user consent. Neither is told who the visitor is. If no back-end is configured, the code still ships but makes no calls.

## Key parts

- **`config.ts`**: Pure environment-variable readers, one for Faro and one for Umami. A reader returns `undefined` when its required variable is unset. `store.ts` treats that as the single opt-in switch.
- **`store.ts`**: The Pinia store `useObservabilityStore`.
  - It initialises the two SDKs lazily and independently, and exposes them through one API.
  - Faro sends only to Grafana Alloy's Faro receiver. Alloy then fans out to Loki, Tempo and Prometheus.
  - Because it is a store, it avoids init-order problems. Components and non-setup contexts such as other stores and the router can call it, as long as the call happens inside a function.

## How it connects

- The only dependency-graph link is `scripts/lighthouse/`. The provided evidence doesn't say how the two relate, so this page doesn't describe that link.
- The module's other relationships are runtime ones. The browser talks to Grafana Alloy's Faro receiver, which forwards to Loki, Tempo and Prometheus. It also talks to Umami. Components, stores and the router can use the store.

## Where to start

1. `config.ts`: short, and it shows which environment variables enable each back-end.
2. `store.ts`: the full API, plus the lazy-init and consent-gating behaviour.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure_observability["src/infrastructure/observability/"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src_infrastructure_observability --- m_scripts_lighthouse
    style m_src_infrastructure_observability stroke-width:3px
```

[[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]]

## Files
- `src/infrastructure/observability/config.ts` — Pure environment-variable readers for the two telemetry back-ends, Grafana Faro (frontend tracing/RUM) and Umami (analytics). Each reader returns `undefined` when its required variable is unset. That is the single opt-in switch `store.ts` checks. A build with neither back-end configured ships the code but calls nothing.
- `src/infrastructure/observability/store.ts` — A Pinia store (`useObservabilityStore`) that puts two independent, lazily initialised telemetry SDKs behind one API. Grafana Faro handles errors, tracing and web-vitals. Umami handles product analytics. The browser only talks to Grafana Alloy's Faro receiver, and Alloy fans out to Loki, Tempo and Prometheus. Using a store avoids init-order problems, so it can be called from components and from non-setup contexts such as stores and the router, as long as the call is inside a function. Both SDKs are consent-gated and neither is ever told who the visitor is.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
