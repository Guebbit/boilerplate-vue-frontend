---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/pairing/
files: 4
updated: 2026-12-19T04:53:14.100188+00:00
---

# scripts/pairing/

## Purpose

This module keeps the frontend repo and its paired backend checkout (the Node or PHP twin) from silently drifting apart. Some files must be identical in both repos, because codegen on each side reads them. A forked copy is still a valid file, so neither repo's CI would notice. The scripts here find those divergences. They also hold the single definition of where the paired backend lives and how to drive it.

## Key parts

- **`spec-identity.ts`**: Holds the fixed list of shared files (`SHARED_FILES`) and the logic that compares them across the two checkouts. The backend carries the same list and comparison, except for `fingerprint`, which only this repo needs.
- **`audit-twin.ts`**: Checks the audit files that either repo may author. These live outside `SHARED_FILES`, which covers only files this repo produces and copies across. The frontend carries a byte-identical copy of this script.
- **`check-spec-identity.ts`**: The CLI entry point, run as `npm run check:pairing`. It compares the shared files against the paired backend checkout, adds the audit-twin check, and sets an exit code that tells the caller what happened.
- **`paired-backend-path.ts`**: The one place that resolves the backend checkout path, plus the env-configured commands and limits for the live e2e profile and demo profile. The Cypress config and the pairing scripts both use it, so they agree on which backend is meant.

## How it connects

- **CI and repo root**: `check-spec-identity.ts` runs in `ci.yml`, which checks out the sibling repo and passes `BACKEND_PATH`. It also runs inside `npm run complete`, so it is wired in through the root `package.json` and workflow files. It can also run on its own.
- **`scripts/e2e/`**: `paired-backend-path.ts` is the shared source for locating and driving the backend in the live e2e and demo profiles. It is also what keeps the Cypress config aligned with these scripts.
- **`scripts/` and `scripts/docs/`**: These are sibling script modules in the dependency graph. The provided material doesn't describe specific calls between them and this module.

## Where to start

Read `spec-identity.ts` first. It defines which files are shared and how they are compared, and the other pairing scripts build on it. Then read `check-spec-identity.ts` to see how the check is run and how its exit codes are used.

## Connected modules
```mermaid
flowchart LR
    m_scripts_pairing["scripts/pairing/"]
    m_scripts["scripts/<br/>17 files"]
    m_scripts_docs["scripts/docs/<br/>4 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_pairing --- m_scripts
    m_scripts_pairing --- m_scripts_docs
    m_scripts_pairing --- m_scripts_e2e
    style m_scripts_pairing stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_docs|scripts/docs/]] · [[target-repo_scripts_e2e|scripts/e2e/]]

## Files
- `scripts/pairing/audit-twin.ts` — Checks that the audit files shared by this repo and its sibling repo (the frontend) are identical, so a change made on one side can't silently diverge. It lives in its own file rather than in `SHARED_FILES`. That list holds files this repo produces and copies across, and these audit files are authored on either side. The frontend carries a byte-identical copy of this script.
- `scripts/pairing/check-spec-identity.ts` — CLI entry point for the cross-repo contract check (`npm run check:pairing`). It compares the files this repo shares with its paired backend checkout, plus the "audit twin" files, and exits with a code that tells the caller what happened. It is wired into `ci.yml` (which checks out the sibling and passes `BACKEND_PATH`) and into `npm run complete`, and it can also run on its own.
- `scripts/pairing/paired-backend-path.ts` — Single source of truth for how this frontend repo locates and drives its paired backend checkout (the live e2e profile and demo profile). It resolves the backend path and the env-configured commands and limits, so that the Cypress config and the pairing scripts all agree on which backend they mean.
- `scripts/pairing/spec-identity.ts` — Defines the cross-repo contract check between this frontend repo and its paired backend (either the Node or the PHP twin). A fixed set of files must be identical in both checkouts. Codegen on both sides reads them, and a forked copy is still a valid file, so neither CI would notice. This module holds the list of shared files and the logic to compare them. The backend carries the same list and comparison, except for `fingerprint`, which only this repo needs.

---
[[target-repo_INDEX|← target-repo index]]
