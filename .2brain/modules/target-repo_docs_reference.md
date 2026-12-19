---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: docs/reference/
files: 15
updated: 2026-12-19T04:51:42.210872+00:00
---

# docs/reference/

## Purpose

`docs/reference/` is the file-by-file lookup section of the docs site, for when you have hit a filename and want to know what it is and what breaks without it. It maps the repository one area at a time, and each entry points to the page in `docs/understand/`, `docs/build/` or `docs/modules/` that explains the concept behind it. It is a map, not a theory section. The pages are typed `reference`, apart from `start.md`, which is typed `concept`.

## Key parts

- **Entry page:** `start.md` is the index. It has a diagram of the repo layout and a table linking every other page here.
- **Source tree, by tier:**
  - `src-infrastructure.md` covers the substrate: http, i18n, stores, composables, observability and utils.
  - `src-app.md` covers `src/app/`, `src/kernel/`, `src/types/`, `src/locales/`, `src/styles/` and the top-level files in `src/`.
  - `src-modules.md` covers the file shapes every domain module is built from, and which module has which.
  - `src-ui.md` covers the domain-free design-system components.
- **Repo root and contracts:**
  - `root.md` covers files with no directory above them, such as build, lint and TypeScript configs, `README.md` and `index.html`.
  - `contracts.md` covers `openapi.yaml`, `asyncapi.yaml`, the generated `contracts/`, and the Orval and Spectral config.
  - `endpoints.md` covers what endpoints answer and what writes send, including the normalised problem-details error shape.
- **Tooling and dependencies:**
  - `scripts.md` covers `scripts/` and `.husky/` hooks.
  - `package-scripts.md` groups the `package.json` scripts by job.
  - `package-dependencies.md` groups the `package.json` dependencies by concern.
- **Tests:** `tests.md` lists the system-level suites in `tests/`, and module-specific tests live inside their modules. `tests-e2e.md` covers the Cypress real-browser suite and cross-module journeys.
- **Ops and vocabulary:**
  - `ops.md` covers `docker/`, `.github/`, compose files, `public/` and the docs site.
  - `glossary.md` defines terms as each module uses them. It is deliberately not one flat list.

## How it connects

- **Repository root (`/`):** `root.md` and `ops.md` document the root's configs, compose files and `.dockerignore`. `contracts.md` documents the specs and tooling configs that sit there. The pages describe the code and tooling, not the other way round.
- **`docs/understand/`:** Nearly every page links here for the concepts behind a file, such as Architecture, Runtime, Modules, State & Routing and Strategic DDD. `src-app.md` states the tier rule: dependencies run `infrastructure` → `kernel` → `modules` → `app`, enforced by `eslint.config.ts`. `start.md` points readers there instead of repeating it.
- **`docs/operate/`:** `ops.md` and `scripts.md` describe the images, CI and tooling that the operate docs cover from the running side.
- **`docs/modules/`:** `src-modules.md` explains the shared shapes of a module, and `glossary.md` defines each module's terms. The per-module detail lives under `docs/modules/`.
- **`docs/build/`:** Many "Read next" links go to `docs/build/` pages such as Getting Started, Docker & Podman and Testing and docs. This section was not on your dependency list, but the pages link to it.

## Where to start

Read `start.md` first. It has the layout diagram and a table saying which page covers which part of the repo. Then go to the page for the area your file is in. `src-modules.md` is the most useful one for the domain code, because most of `src/` is built from the shapes it explains.

## Connected modules
```mermaid
flowchart LR
    m_docs_reference["docs/reference/"]
    m_docs_modules["docs/modules/<br/>4 files"]
    m_docs_operate["docs/operate/<br/>4 files"]
    m_docs_understand["docs/understand/<br/>31 files"]
    m_docs_reference --- m_docs_modules
    m_docs_reference --- m_docs_operate
    m_docs_reference --- m_docs_understand
    style m_docs_reference stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_docs_modules|docs/modules/]] · [[target-repo_docs_operate|docs/operate/]] · [[target-repo_docs_understand|docs/understand/]]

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
