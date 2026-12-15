---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: docs/reference/
files: 15
updated: 2026-12-14T12:50:55.139548+00:00
---

# docs/reference/

## Purpose

`docs/reference/` is the lookup section of the project documentation. It holds mostly reference-type pages, each covering one area of the repository: the API surface (contracts and endpoints), source-tree areas, tests, scripts and package metadata. It also holds a shared glossary and one concept page, `start.md`.

## Key parts

- **Source-tree pages** (`src-app.md`, `src-infrastructure.md`, `src-modules.md`, `src-ui.md`): one reference page for each of the `app`, `infrastructure`, `modules` and `ui` areas under `src/`.
- **Interface pages** (`contracts.md`, `endpoints.md`): the project's contracts and endpoints.
- **Tooling and packaging pages** (`package-dependencies.md`, `package-scripts.md`, `scripts.md`, `root.md`): package dependencies, package scripts, the scripts directory and the repository root.
- **Testing pages** (`tests.md`, `tests-e2e.md`): the general test suite and the end-to-end tests.
- **Operations and vocabulary** (`ops.md`, `glossary.md`): operational notes and shared terminology.
- **Entry point** (`start.md`): the only page typed as a concept rather than a reference. It is the orientation page for this section.

## How it connects

- **`src/` and `src/infrastructure/`:** the `src-*.md` pages document the source tree, and `src-infrastructure.md` corresponds to `src/infrastructure/`.
- **`/` (repository root):** `root.md`, `package-dependencies.md`, `package-scripts.md` and `scripts.md` cover root-level files and tooling.
- **`docs/` and `docs/modules/`:** this section sits inside `docs/`. `docs/modules/` is a sibling documentation area, and the pages here are the reference-style companion to it.

I could not open the files themselves, because `docs/reference/` does not exist in the environment I was given. These relationships come from the file names and the dependency list, not from the page contents.

## Where to start

- `start.md`: it is the only concept page, so it is the likely orientation page for the section.
- `glossary.md`: read it next so the terms on the other pages make sense.

## Connected modules
```mermaid
flowchart LR
    m_docs_reference["docs/reference/"]
    m_docs["docs/<br/>10 files"]
    m_docs_modules["docs/modules/<br/>12 files"]
    m_src["src/<br/>28 files"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_docs_reference --- m_docs
    m_docs_reference --- m_docs_modules
    m_docs_reference --- m_src
    m_docs_reference --- m_src_infrastructure
    style m_docs_reference stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_docs|docs/]] · [[target-repo_docs_modules|docs/modules/]] · [[target-repo_src|src/]] · [[target-repo_src_infrastructure|src/infrastructure/]]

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
