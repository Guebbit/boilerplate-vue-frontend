---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: docs/understand/
files: 31
updated: 2026-12-14T12:51:09.507745+00:00
---

# docs/understand/

## Purpose

`docs/understand/` is the "how the boilerplate thinks" section of the docs. It covers patterns and structure rather than product details: the architecture, how code is split into tiers and modules, how a request moves through the app, and the design, security and content conventions. The app is a Vue front end driven by OpenAPI/AsyncAPI contracts. The pages are mostly concept pages. There is one reference page (`extension-points.md`) and one task page (`modules-adding-and-deleting.md`).

## Key parts

- **Entry and orientation**
  - `start.md` is the section's landing page, with a one-screen theory diagram.
  - `reading-path.md` names the files to read in the first hour and what to skip.
  - `tools-explained.md` and `tool-map.md` cover the tool stack.
  - `sitemap.md` holds the route table and access control. The table is generated from the enabled modules' route records, and a test fails when it drifts.
- **Structure and boundaries**
  - `architecture.md` describes the big blocks and their boundaries.
  - `layers.md` is the folder map: tiers (app, registry, infrastructure, modules) against layers (route, view, store, schema). `layers-decisions.md` is its companion.
  - `modules.md` is the module contract. The stated goal is that deleting a domain means removing one folder and running `npm run regenerate`.
  - `modules-adding-and-deleting.md` is the task page for adding or deleting a module.
  - `extension-points.md` lists the places a module can plug in, such as navigation entries, slots and audit flags.
- **Domain modelling**
  - `domain-layer.md`, `domain-layer-ddd.md` and `strategic-ddd.md` cover the domain layer and DDD.
  - `shared-rules.md` also belongs to this group.
- **Runtime behaviour**
  - `request-flow.md` and `request-flow-strategies.md` cover how requests flow.
  - `state-and-routing.md`, `loading-state.md`, `realtime.md`, `runtime.md` and `browser-storage.md` cover state, routing, loading, realtime and browser storage.
  - `i18n.md` covers internationalisation.
  - `tours.md` covers the driver.js guided tours.
- **Security**: `security.md` and `web-attack-defences.md`.
- **Design and content**: `design-system.md`, `design-system-touch-and-layout.md`, `design-judgement.md` and `content-style.md`.
- **Direction**: `roadmap.md`.

## How it connects

The dependency graph lists no connections for this module. It is a self-contained documentation set that cross-links internally, for example `architecture.md` to `layers.md` and `modules.md` to `layers.md`. The pages also point at source paths such as `src/kernel/registry.ts`, `src/modules/*` and `src/infrastructure/`. Several pages cite tests that guard what they describe, such as `tests/cross-cutting/sitemap-document.spec.ts` for the sitemap and per-point specs for `extension-points.md`. `sitemap.md` also links to per-module pages under `docs/modules/`.

## Where to start

- `start.md`: the section's overview and diagram of how contracts, architecture, layers and request flow relate.
- `reading-path.md`: an ordered list of the few files that carry the shape of the codebase. Read it before opening the source.

After those two, read `layers.md` and `modules.md` for the structural rules.

## Connected modules
_(none)_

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
[[target-repo_INDEX|← target-repo index]]
