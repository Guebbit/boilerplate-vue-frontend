---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: docs/understand/
files: 31
updated: 2026-12-24T23:36:02.369440+00:00
---

# docs/understand/

## Purpose

`docs/understand/` is the "how the boilerplate thinks" section of the docs. It holds concept pages, plus one reference page (`extension-points.md`) and one task page (`modules-adding-and-deleting.md`). They cover the architecture, the layering rules, the request and realtime flows, the design system, security, and the tool choices. The pages are about patterns and structure, not product details.

## Key parts

- **Orientation:** `start.md` is the section entry. It has a one-screen theory diagram. `reading-path.md` names the first files to read in the code and what to skip. `tools-explained.md` and `tool-map.md` explain why each dependency (Pinia, Vuetify, Orval, Faro and others) is there. `tours.md` describes the in-app guided tour built on driver.js.
- **Structure and layering:** `architecture.md` shows the big blocks and their boundaries. `layers.md` is the folder map. It separates tiers (app, registry, infrastructure, modules) from layers (route, view, store, schema). `layers-decisions.md` is the companion page for those choices. `modules.md` covers what a module declares in its manifest. `modules-adding-and-deleting.md` is the procedure for adding or removing a domain. `extension-points.md` is a table of the doors a module can plug into: pinned nav entries, nav groups, the `home` and `app-bar` slots, and `trackBrowsing`. Each one lists where it is declared, who reads it and which test covers it.
- **Domain modelling:** `domain-layer.md`, `domain-layer-ddd.md` and `strategic-ddd.md`.
- **Runtime behaviour:** `request-flow.md` and `request-flow-strategies.md`, `realtime.md`, `state-and-routing.md`, `loading-state.md`, `runtime.md`, `browser-storage.md` and `i18n.md`.
- **Rules and access:** `shared-rules.md` explains how YAML under `shared/rules/` is turned into generated TypeScript. `sitemap.md` holds the route and access table. A test regenerates that table and fails when it drifts. `security.md` and `web-attack-defences.md` cover the security side.
- **UI and content:** `design-system.md`, `design-system-touch-and-layout.md`, `design-judgement.md` and `content-style.md`.
- **Planning:** `roadmap.md`.

## How it connects

- **`src/kernel/`:** `extension-points.md` points at `src/kernel/registry.ts` (`AppModule.navigation`, `AppNavigationEntry`) and `src/kernel/slots.ts`. These are the registry and slot mechanisms the pages describe.
- **`src/infrastructure/`:** `architecture.md` and `layers.md` place `http/`, `observability/`, `session.ts`, `create-sse-client.ts` and similar files in this tier. They describe it as knowing nothing about this app. `extension-points.md` cites `src/infrastructure/analytics-consent.ts` for `trackBrowsing`.
- **`scripts/audit/`:** `design-system.md` refers to the `css-invasive` audit skill at `scripts/audit/css-invasive/SKILL.md`.
- **Repository root:** The pages link out to other doc sections such as `../build/api-contracts.md` and `../modules/`. They also mention root-level pieces such as `src/modules.ts`, the `contracts/` files, `shared/rules/` and the `tests/` specs that keep generated tables in sync. `sitemap.md` and `shared-rules.md` name npm scripts and generators at the repo level.

## Where to start

- `start.md`: it has the theory diagram and the links into the rest of the section.
- `reading-path.md`: it lists the nine files to read first in the code, in order.

After those, read `layers.md` for the folder map.

## Connected modules
```mermaid
flowchart LR
    m_docs_understand["docs/understand/"]
    m_scripts_audit["scripts/audit/<br/>36 files"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_docs_understand --- m_scripts_audit
    m_docs_understand --- m_src_infrastructure
    m_docs_understand --- m_src_kernel
    style m_docs_understand stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] · [[boilerplate-vue-frontend_src_infrastructure|src/infrastructure/]] · [[boilerplate-vue-frontend_src_kernel|src/kernel/]]

## Files
- `docs/understand/architecture.md` — type: concept
- `docs/understand/browser-storage.md` — type: concept
- `docs/understand/content-style.md` — type: concept
- `docs/understand/design-judgement.md` — type: concept
- `docs/understand/design-system-touch-and-layout.md` — type: concept
- `docs/understand/design-system.md` — type: concept
- `docs/understand/domain-layer-ddd.md` — type: concept
- `docs/understand/domain-layer.md` — type: concept
- `docs/understand/extension-points.md` — type: reference
- `docs/understand/i18n.md` — type: concept
- `docs/understand/layers-decisions.md` — type: concept
- `docs/understand/layers.md` — type: concept
- `docs/understand/loading-state.md` — type: concept
- `docs/understand/modules-adding-and-deleting.md` — type: task
- `docs/understand/modules.md` — type: concept
- `docs/understand/reading-path.md` — type: concept
- `docs/understand/realtime.md` — type: concept
- `docs/understand/request-flow-strategies.md` — type: concept
- `docs/understand/request-flow.md` — type: concept
- `docs/understand/roadmap.md` — type: concept
- `docs/understand/runtime.md` — type: concept
- `docs/understand/security.md` — type: concept
- `docs/understand/shared-rules.md` — type: concept
- `docs/understand/sitemap.md` — type: concept
- `docs/understand/start.md` — type: concept
- `docs/understand/state-and-routing.md` — type: concept
- `docs/understand/strategic-ddd.md` — type: concept
- `docs/understand/tool-map.md` — type: concept
- `docs/understand/tools-explained.md` — type: concept
- `docs/understand/tours.md` — type: concept
- `docs/understand/web-attack-defences.md` — type: concept

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
