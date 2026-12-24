---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: docs/reference/
files: 15
updated: 2026-12-24T23:35:46.875787+00:00
---

# docs/reference/

## Purpose

`docs/reference/` is the lookup section of the docs site. Each page answers "what is this file or folder, and what does it do?" for one part of the repo: the root files, `scripts/`, `src/`, the tests, the contracts, the ops files and the package manifests. It is a map, not a tutorial. The pages say what a thing is and link out to the concept pages in `understand/` and `build/` for the reasoning.

## Key parts

- **Entry point:** `start.md` is the only `concept` page. It is a "File Glossary" for when you find a filename and don't know what it is, and it points to the other pages.
- **Source tree pages:** `src-app.md`, `src-modules.md`, `src-ui.md` and `src-infrastructure.md` each cover one tier of `src/`. `src-infrastructure.md` describes the bottom tier, which knows nothing about any domain. It is the browser-side counterpart of the backend's infrastructure tier.
- **API and contracts:**
  - `contracts.md` explains that `openapi.yaml` and `asyncapi.yaml` are authored in the paired backend and copied here unchanged. The `contracts/` folder is generated from them, and `npm run check:pairing` fails the build if the two copies diverge.
  - `endpoints.md` covers the shared response shapes (resource, `{ items, meta }`, `204`, RFC 9457 problem details). It does not list the endpoints themselves; it says where each one is listed.
- **Tooling and packages:**
  - `scripts.md` describes the files in `scripts/` and `.husky/` hooks.
  - `package-scripts.md` lists the `npm run` entries by name and says when to run each.
  - `package-dependencies.md` covers the dependencies.
  - `root.md` covers the files at the repo root.
- **Tests:** `tests.md` and `tests-e2e.md`.
- **Ops:** `ops.md` covers the production image (a static bundle behind nginx), the CI that gates changes, the compose files, the served assets and the docs site.
- **Vocabulary:** `glossary.md`.

## How it connects

- **`src/infrastructure/`:** `src-infrastructure.md` documents this code. It describes the layering that `eslint.config.ts` enforces: infrastructure never knows about modules.
- **`scripts/pairing/`:** `contracts.md` and `scripts.md` describe the pairing checks. These keep the frontend's contract copies identical to the backend's, and `npm run check:pairing` runs them.
- **`docs/operate/`:** `ops.md` covers the images, CI and compose files from a file-by-file angle. The operating guidance for them lives in `docs/operate/`.
- **Other doc sections:** pages link to `understand/` (including the tool map) and `build/api-contracts.md` instead of repeating their explanations.

## Where to start

- `start.md`: it is the index. Look up the filename you're puzzled by, and it tells you what the file is and which page explains it.
- `package-scripts.md`: it lists every `npm run` command, and `scripts.md` explains the files behind them.

## Connected modules
```mermaid
flowchart LR
    m_docs_reference["docs/reference/"]
    m_docs_operate["docs/operate/<br/>4 files"]
    m_scripts_pairing["scripts/pairing/<br/>4 files"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_docs_reference --- m_docs_operate
    m_docs_reference --- m_scripts_pairing
    m_docs_reference --- m_src_infrastructure
    style m_docs_reference stroke-width:3px
```

[[boilerplate-vue-frontend_docs_operate|docs/operate/]] · [[boilerplate-vue-frontend_scripts_pairing|scripts/pairing/]] · [[boilerplate-vue-frontend_src_infrastructure|src/infrastructure/]]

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
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
