---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/pairing/
files: 4
updated: 2026-12-24T23:37:17.738954+00:00
---

# scripts/pairing/

## Purpose

This module guards the contract between this frontend repo and its paired backend checkout. A fixed set of files must be identical on both sides because codegen in each repo reads them. A one-line fork would still be a valid spec and pass both CIs, so this module compares the files directly. It also holds the shared configuration for locating and driving the paired backend.

## Key parts

- **`check-spec-identity.ts`**: CLI entry point, run with `npm run check:pairing`. It compares the shared files with the paired backend, plus the audit twin files, and sets an exit code that tells the caller what happened. It is wired into `ci.yml` and `npm run complete`, and it can also run on its own.
- **`spec-identity.ts`**: The comparison itself. It holds the shared-file list, the comparison and reporting logic, and a content `fingerprint` that tolerates YAML serialisation differences. The backend carries the same list and comparison but not `fingerprint`. This repo needs it because it can pair with either the Node or the PHP backend.
- **`audit-twin.ts`**: Checks that the audit files shared with the sibling repo are identical. These files are authored on either side, so they are not in `SHARED_FILES`, which lists files this repo produces and copies across. The frontend carries a byte-identical copy of this script.
- **`paired-backend-path.ts`**: The single source of truth for the paired backend. It resolves the checkout path, the live-profile reset command, the demo-boot command and the demo shard ceiling. Every consumer reads the same configuration, so they all mean the same backend.

## How it connects

The dependency graph links this module to `/` (repository root), `docs/reference/`, `scripts/`, `scripts/docs/` and `scripts/e2e/`. The evidence here only supports the following relationships:

- The root `ci.yml` and the `npm run complete` script invoke `check-spec-identity.ts`. In CI, the workflow checks out the sibling repo and passes `BACKEND_PATH`.
- `paired-backend-path.ts` exists so that other consumers resolve the backend identically. Its reset command, demo-boot command and demo shard ceiling suggest consumers such as `scripts/e2e/`, but the evidence here doesn't say which ones.
- The links to `docs/reference/`, `scripts/` and `scripts/docs/` are not described in the available material. Check the imports before relying on them.

## Where to start

- Read `spec-identity.ts` first. It has the shared-file list and the comparison and fingerprint logic, which is the core of the check.
- Then read `check-spec-identity.ts` to see how the check is run and what its exit codes mean. Open `paired-backend-path.ts` when you need to know how the backend is located.

## Connected modules
```mermaid
flowchart LR
    m_scripts_pairing["scripts/pairing/"]
    m_docs_reference["docs/reference/<br/>15 files"]
    m_scripts["scripts/<br/>14 files"]
    m_scripts_docs["scripts/docs/<br/>4 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_pairing --- m_docs_reference
    m_scripts_pairing --- m_scripts
    m_scripts_pairing --- m_scripts_docs
    m_scripts_pairing --- m_scripts_e2e
    style m_scripts_pairing stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_docs_reference|docs/reference/]] · [[boilerplate-vue-frontend_scripts|scripts/]] · [[boilerplate-vue-frontend_scripts_docs|scripts/docs/]] · [[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]]

## Files
- `scripts/pairing/audit-twin.ts` — Checks that the audit files shared by this repo and its sibling repo (the frontend) are identical, so a change made on one side can't silently diverge. It lives in its own file rather than in `SHARED_FILES`. That list holds files this repo produces and copies across, and these audit files are authored on either side. The frontend carries a byte-identical copy of this script.
- `scripts/pairing/check-spec-identity.ts` — CLI entry point for the cross-repo contract check (`npm run check:pairing`). It compares the files this repo shares with its paired backend checkout, plus the "audit twin" files, and exits with a code that tells the caller what happened. It is wired into `ci.yml` (which checks out the sibling and passes `BACKEND_PATH`) and into `npm run complete`, and it can also run on its own.
- `scripts/pairing/paired-backend-path.ts` — Single source of truth for where the paired backend checkout lives and how to drive it from this repo. It resolves the backend path, the live-profile reset command, the demo-boot command and the demo shard ceiling, so every consumer reads the same configuration and cannot disagree about which backend they mean.
- `scripts/pairing/spec-identity.ts` — Implements the cross-repo contract check. A fixed set of files must be identical in this frontend repo and the paired backend, because codegen on both sides reads them. A one-line fork would stay a valid spec and pass both CIs. This file holds the shared-file list, a content "fingerprint" that tolerates YAML serialisation differences, and the comparison and reporting logic. The backend carries the same list and comparison, but not `fingerprint`, which exists because this repo can pair with either the Node or the PHP backend.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
