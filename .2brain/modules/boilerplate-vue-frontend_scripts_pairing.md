---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/pairing/
files: 4
updated: 2026-12-29T05:17:48.314097+00:00
---

# scripts/pairing/

## Purpose

`scripts/pairing/` keeps this frontend repo and its paired backend checkout in sync. It checks that the files both sides rely on, such as API specs and shared keys, haven't silently diverged. It also holds the shared logic for locating and driving the paired backend.

## Key parts

- **`spec-identity.ts`** holds the list of shared files and the comparison logic. The files are the OpenAPI/AsyncAPI specs, authorization keys, frontend links, cookies and the demo webhook TLS pair. Codegen on both sides reads them, so a fork would go unnoticed by either CI. The backend carries the same list and comparison, except for `fingerprint`, which is specific to this repo.
- **`audit-twin.ts`** checks that the audit files shared with the sibling repo are identical. These files are authored on either side, so they are kept out of `SHARED_FILES`, which only lists files this repo produces and copies across. The frontend carries a byte-identical copy of this script.
- **`check-spec-identity.ts`** is the CLI entry point, run as `npm run check:pairing`. It runs the shared-file comparison and the audit-twin check, then exits with a code that tells the caller what happened.
- **`paired-backend-path.ts`** is the single source of truth for locating the paired backend. It resolves the backend path and the commands for resetting and booting it, so every consumer means the same backend.

## How it connects

- `check-spec-identity.ts` is wired into `ci.yml` and into `npm run complete`, both at the repository root level. In CI, the workflow checks out the sibling repo and passes `BACKEND_PATH`. It can also run on its own.
- `paired-backend-path.ts` is shared so that every consumer agrees on which backend checkout it uses. The graph links this module to `scripts/demo/`, `scripts/docs/` and `scripts/e2e/`, and those are the scripts that would plausibly drive the backend. The evidence here doesn't say which of them import it.
- The shared files are compared against the backend checkout, which mirrors the same list and comparison logic.

## Where to start

- **`check-spec-identity.ts`** shows how the check is run and what its exit codes mean.
- **`spec-identity.ts`** has the list of shared files and the comparison logic. Read it next to see what must stay identical across the two repos.

## Connected modules
```mermaid
flowchart LR
    m_scripts_pairing["scripts/pairing/"]
    m_scripts_demo["scripts/demo/<br/>2 files"]
    m_scripts_docs["scripts/docs/<br/>4 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_pairing --- m_scripts_demo
    m_scripts_pairing --- m_scripts_docs
    m_scripts_pairing --- m_scripts_e2e
    style m_scripts_pairing stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts_demo|scripts/demo/]] · [[boilerplate-vue-frontend_scripts_docs|scripts/docs/]] · [[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]]

## Files
- `scripts/pairing/audit-twin.ts` — Checks that the audit files shared by this repo and its sibling repo (the frontend) are identical, so a change made on one side can't silently diverge. It lives in its own file rather than in `SHARED_FILES`. That list holds files this repo produces and copies across, and these audit files are authored on either side. The frontend carries a byte-identical copy of this script.
- `scripts/pairing/check-spec-identity.ts` — CLI entry point for the cross-repo contract check (`npm run check:pairing`). It compares the files this repo shares with its paired backend checkout, plus the "audit twin" files, and exits with a code that tells the caller what happened. It is wired into `ci.yml` (which checks out the sibling and passes `BACKEND_PATH`) and into `npm run complete`, and it can also run on its own.
- `scripts/pairing/paired-backend-path.ts` — Single source of truth for how this frontend repo locates and drives its paired backend checkout. It resolves the backend path and the commands for resetting and booting the backend, so every consumer agrees on which backend it means.
- `scripts/pairing/spec-identity.ts` — Implements the cross-repo contract check. A fixed set of files (OpenAPI/AsyncAPI specs, authorization keys, frontend links, cookies, demo webhook TLS pair) must be identical in this frontend repo and the paired backend. Codegen on both sides reads them, so a silent fork would go unnoticed by either CI. This file holds the list of shared files and the comparison logic. The backend carries the same list and comparison, except for `fingerprint`, which is specific to this repo.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
