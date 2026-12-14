---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: docs/reference/
files: 15
updated: 2026-12-14T09:34:42.426678+00:00
---

# docs/reference/

## Purpose

`docs/reference/` is the lookup half of the docs site. It has one page per area of the repository, and each page says what a given file or directory is and what breaks without it. It does not teach concepts. Most pages hand explanation off to `docs/understand/`, `docs/build/` and `docs/operate/`. The one exception is `start.md`, a concept page that works as a file glossary for finding what an unfamiliar filename is.

## Key parts

- **Entry point and vocabulary**
  - `start.md` is the "I found a filename, what is it?" map.
  - `glossary.md` defines terms per module, because the same word can mean different things in different bounded contexts (a `Note` here is a view of the backend's note).
- **Source tree (`src-*.md`)**
  - `src-app.md` covers the app shell, the kernel module system and the top-level types.
  - `src-infrastructure.md` covers the bottom tier, which knows nothing of domains.
  - `src-modules.md` explains the file shapes that every domain module repeats.
  - `src-ui.md` covers the domain-free design-system kit.
  - Dependencies run one way: infrastructure → kernel → modules → app, and `eslint.config.ts` enforces it.
- **API surface**
  - `contracts.md` explains that `openapi.yaml` and `asyncapi.yaml` are authored in the paired backend and copied here byte-for-byte. Generated client code under `contracts/` comes from them, and `npm run check` fails if the two copies diverge.
  - `endpoints.md` covers the response and error shapes every endpoint shares and points to where each endpoint is listed.
- **Tooling and configuration**
  - `package-scripts.md` groups the `package.json` scripts by job.
  - `package-dependencies.md` groups the dependencies by concern.
  - `scripts.md` describes the files in `scripts/` and the `.husky/` git hooks.
  - `root.md` covers root-level files, most of which are tool entry points.
- **Ops**
  - `ops.md` covers images, CI, served assets and the docs site itself.
- **Tests**
  - `tests.md` lists what each test guarantees. Module-level tests live in their modules, and system-level tests live in `tests/`.
  - `tests-e2e.md` covers the Cypress end-to-end suite, which runs a real browser against a real backend.

## How it connects

- **Repository root `/`:** `root.md`, `package-scripts.md`, `package-dependencies.md`, `contracts.md` and `ops.md` document root files such as `package.json`, `eslint.config.ts`, the OpenAPI/AsyncAPI specs and the compose files. The `src-*.md`, `scripts.md` and test pages document the `src/`, `scripts/` and `tests/` trees.
- **`docs/understand/`:** Pages here link into it for the underlying ideas, such as Architecture, Modules, Runtime and the Tool map. `src-app.md` tells readers to read Architecture first.
- **`docs/modules/`:** `src-modules.md` explains the shared module file shapes once, and the per-module pages cover individual domains.
- **`docs/operate/`:** `ops.md` and the script and CI pages describe the operational files. Procedures for running them belong to the operate pages.
- **`docs/build/`:** `start.md` and the contract pages link to the API contracts page there.

## Where to start

- `start.md` is the best first read. It maps a filename to what the file is and which concept page explains it.
- `src-app.md` is next if you are orienting in the code. It lays out the tier structure that the other `src-*.md` pages build on.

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
