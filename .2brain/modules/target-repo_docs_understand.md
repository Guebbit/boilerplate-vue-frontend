---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: docs/understand/
files: 31
updated: 2026-12-14T09:34:50.036323+00:00
---

# docs/understand/

## Purpose

`docs/understand/` holds the explanatory, "why is it built this way" documentation for the codebase. It is mostly concept pages covering architecture, layering, the domain model, the design system, security, and runtime behavior. It also includes one task guide (`modules-adding-and-deleting.md`) and one reference page (`extension-points.md`).

## Key parts

- **Orientation and navigation**: `start.md`, `reading-path.md`, `tours.md`, `sitemap.md`, `tool-map.md`, `tools-explained.md` and `roadmap.md` help a newcomer find their way around.
- **Architecture and layering**: `architecture.md`, `layers.md`, `layers-decisions.md`, `modules.md` and `shared-rules.md` describe the overall structure and its rules. `modules-adding-and-deleting.md` is the how-to for adding or removing a module.
- **Domain modelling**: `domain-layer.md`, `domain-layer-ddd.md` and `strategic-ddd.md` cover the domain layer and the DDD approach.
- **Request and runtime behavior**: `request-flow.md`, `request-flow-strategies.md`, `runtime.md`, `realtime.md`, `state-and-routing.md`, `loading-state.md` and `browser-storage.md`.
- **UI and design**: `design-system.md`, `design-system-touch-and-layout.md`, `design-judgement.md`, `content-style.md` and `i18n.md`.
- **Security**: `security.md` and `web-attack-defences.md`.
- **Extending**: `extension-points.md` is the one reference-type page. It lists where the codebase is meant to be extended.

## How it connects

This module links to `docs/reference/`. The `understand` pages explain concepts and rationale, and `reference/` is the companion for lookup-style detail. The reference page `extension-points.md` sits closest to that boundary. I couldn't read the files themselves, so I can't say which individual pages link across.

## Where to start

- `start.md` is the entry point for the section.
- `reading-path.md` gives a suggested order through the concept pages. After it, `architecture.md` gives the big-picture structure that the layer, domain and request-flow pages build on.

## Connected modules
```mermaid
flowchart LR
    m_docs_understand["docs/understand/"]
    m_docs_reference["docs/reference/<br/>15 files"]
    m_docs_understand --- m_docs_reference
    style m_docs_understand stroke-width:3px
```

[[target-repo_docs_reference|docs/reference/]]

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
