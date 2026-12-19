---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: docs/reference/
files: 15
updated: 2026-12-19T06:51:02.177950+00:00
---

# docs/reference/

## Purpose

`docs/reference/` is the lookup section of the documentation. It holds mostly `reference`-type pages, plus one `concept` page (`start.md`). The pages cover the project's contracts, endpoints, glossary, operations, package metadata, and the layout of the source and test trees. I couldn't read the files themselves, so this page is based on file names and declared types only.

## Key parts

- **Entry point**
  - `start.md` is the only `concept` page. The others are `reference`.
- **Interfaces and vocabulary**
  - `contracts.md` and `endpoints.md` appear to document the project's contracts and endpoints.
  - `glossary.md` appears to define project terms.
- **Source layout**
  - `root.md`, `src-app.md`, `src-infrastructure.md`, `src-modules.md` and `src-ui.md` look like per-area references. They map to the repository root and to the app, infrastructure, modules and UI parts of `src/`.
- **Tooling and packaging**
  - `package-dependencies.md`, `package-scripts.md` and `scripts.md` appear to cover package dependencies, package scripts and repository scripts.
  - `ops.md` appears to cover operations.
- **Tests**
  - `tests.md` and `tests-e2e.md` appear to reference the test suites, including end-to-end tests.

## How it connects

- The module is linked to the repository root (`/`) in the dependency graph. The `root.md` and `package-*.md` pages likely describe root-level files, but I couldn't confirm that.
- It is also linked to `docs/modules/` and `docs/understand/`. This probably means it sits beside module-level and explanatory documentation, with reference pages complementing those. I haven't verified the specific cross-links.

## Where to start

- `start.md`: it is the only concept-type page, so it is the likely orientation point for the section.
- `glossary.md`: read it next, so the terms used in the other reference pages are familiar.

## Connected modules
```mermaid
flowchart LR
    m_docs_reference["docs/reference/"]
    m_docs_modules["docs/modules/<br/>12 files"]
    m_docs_understand["docs/understand/<br/>31 files"]
    m_docs_reference --- m_docs_modules
    m_docs_reference --- m_docs_understand
    style m_docs_reference stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_docs_modules|docs/modules/]] · [[target-repo_docs_understand|docs/understand/]]

## Files
- `docs/reference/contracts.md` — type: reference
- `docs/reference/endpoints.md` — type: reference
- `docs/reference/glossary.md` — type: reference
- `docs/reference/ops.md` — type: reference
- `docs/reference/package-dependencies.md` — type: reference
- `docs/reference/package-scripts.md` — type: reference
- `docs/reference/root.md` — type: reference
- `docs/reference/scripts.md` — type: reference
- `docs/reference/src-app.md` — type: reference
- `docs/reference/src-infrastructure.md` — type: reference
- `docs/reference/src-modules.md` — type: reference
- `docs/reference/src-ui.md` — type: reference
- `docs/reference/start.md` — type: concept
- `docs/reference/tests-e2e.md` — type: reference
- `docs/reference/tests.md` — type: reference

---
[[target-repo_INDEX|← target-repo index]]
