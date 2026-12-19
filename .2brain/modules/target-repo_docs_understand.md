---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: docs/understand/
files: 31
updated: 2026-12-19T04:51:51.299170+00:00
---

# docs/understand/

## Purpose

`docs/understand/` holds the concept pages that explain how the codebase is designed and why. It covers architecture, layering, the domain layer, the request flow, runtime behaviour, security, the design system, and cross-cutting concerns such as i18n, browser storage, and loading state. It is the "explanation" part of the docs, separate from the task-oriented and reference material in sibling directories. This page is based only on the file names and page types in the module. I couldn't read the page contents, so the descriptions below are inferred from the file names.

## Key parts

- **Orientation and navigation**: `start.md`, `reading-path.md`, `tours.md`, `sitemap.md`, `tool-map.md`, `tools-explained.md`, `roadmap.md`. These appear to be entry points, suggested reading orders, and maps of the docs and tooling.
- **Architecture and layering**: `architecture.md`, `layers.md`, `layers-decisions.md`, `modules.md`, `modules-adding-and-deleting.md`, `shared-rules.md`, `extension-points.md`. These cover the overall structure, the layer rules and the decisions behind them, how modules are organised, and where the system can be extended. `modules-adding-and-deleting.md` is the only `task` page here, and `extension-points.md` is the only `reference` page.
- **Domain design**: `domain-layer.md`, `domain-layer-ddd.md`, `strategic-ddd.md`. These cover the domain layer and the domain-driven-design (DDD) approach.
- **Request handling and runtime**: `request-flow.md`, `request-flow-strategies.md`, `runtime.md`, `realtime.md`, `state-and-routing.md`, `loading-state.md`, `browser-storage.md`.
- **Security**: `security.md`, `web-attack-defences.md`.
- **Design system and content**: `design-system.md`, `design-system-touch-and-layout.md`, `design-judgement.md`, `content-style.md`, `i18n.md`.

## How it connects

- **`docs/modules/`**: `modules.md` and `modules-adding-and-deleting.md` describe modules in general terms, which fits with the per-module documentation that module is linked to.
- **`docs/operate/`**: `runtime.md`, `security.md`, and `web-attack-defences.md` explain how things work and why. Operational procedures belong in this directory, where the module is connected.
- **`docs/reference/`**: `extension-points.md` is itself a reference page, and the concept pages give background for the detailed reference material there.
- **Repository root**: the pages describe the project as a whole and are linked with the root-level files, such as the README.

The graph says these links exist. I haven't checked individual cross-references between pages.

## Where to start

- `start.md`: the entry point to this section.
- `reading-path.md`: a suggested order through the pages. Follow it with `architecture.md` and `layers.md` for the big picture.

## Connected modules
```mermaid
flowchart LR
    m_docs_understand["docs/understand/"]
    m_docs_modules["docs/modules/<br/>4 files"]
    m_docs_operate["docs/operate/<br/>4 files"]
    m_docs_reference["docs/reference/<br/>15 files"]
    m_docs_understand --- m_docs_modules
    m_docs_understand --- m_docs_operate
    m_docs_understand --- m_docs_reference
    style m_docs_understand stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_docs_modules|docs/modules/]] · [[target-repo_docs_operate|docs/operate/]] · [[target-repo_docs_reference|docs/reference/]]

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
