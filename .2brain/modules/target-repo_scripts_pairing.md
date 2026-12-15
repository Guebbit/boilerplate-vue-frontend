---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/pairing/
files: 4
updated: 2026-12-15T05:45:38.468837+00:00
---

# scripts/pairing/

## Purpose

`scripts/pairing/` keeps this frontend repo in sync with its paired backend checkout (a sibling repo, `boilerplate-node-backend` by default). It does two jobs. It checks that files shared between the two repos have not silently diverged. It is also the single place that knows where the backend lives and how to drive it.

## Key parts

- **Cross-repo contract check**
  - `spec-identity.ts` holds the fixed list of files that must be identical in both repos. Codegen on both sides reads the specs among them. It compares them against a sibling checkout. The backend carries the same list and comparison. It leaves out `fingerprint`, because this repo can pair with either the Node or the PHP backend, and the two serialise YAML differently.
  - `audit-twin.ts` checks that `scripts/audit/RULES.md` and `scripts/audit/check-clean.ts` are identical in both checkouts. These files are authored on either side, so they are kept apart from the `SHARED_FILES` list, which covers files this repo produces and copies across. The frontend carries a byte-identical copy of this file.
  - `check-spec-identity.ts` is the CLI entry point (`npm run check`). It runs both the shared-file comparison and the audit-twin comparison.
- **Backend location and drive config**
  - `paired-backend-path.ts` resolves the backend checkout path. It also holds the commands and limits used by the live e2e and demo profiles. Consumers read these values from the real environment or `.env`.

## How it connects

- `check-spec-identity.ts` is wired into `ci.yml` and into `npm run complete`, the pre-commit gate at the repository root. It can also be run standalone.
- `audit-twin.ts` compares two files in `scripts/audit/`.
- `paired-backend-path.ts` supplies the backend path and the live e2e and demo commands and limits. The dependency graph links this module to `scripts/e2e/` and `scripts/docs/`, so those are the likely consumers. The evidence doesn't say which files use it.

## Where to start

- `check-spec-identity.ts`: the entry point. It shows what `npm run check` does and how the other checks are combined.
- `paired-backend-path.ts`: read it to see how the backend is located and configured.

## Connected modules
```mermaid
flowchart LR
    m_scripts_pairing["scripts/pairing/"]
    m_scripts["scripts/<br/>14 files"]
    m_scripts_docs["scripts/docs/<br/>4 files"]
    m_scripts_e2e["scripts/e2e/<br/>33 files"]
    m_scripts_pairing --- m_scripts
    m_scripts_pairing --- m_scripts_docs
    m_scripts_pairing --- m_scripts_e2e
    style m_scripts_pairing stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_docs|scripts/docs/]] · [[target-repo_scripts_e2e|scripts/e2e/]]

## Files
- `scripts/pairing/audit-twin.ts` — Checks that two audit files, `scripts/audit/RULES.md` and `scripts/audit/check-clean.ts`, are identical in this repo and its sibling (frontend) checkout. This stops an audit rule changed on one side from silently diverging. It is kept separate from the `SHARED_FILES` list because that list covers files this repo produces and copies across, whereas these two files are authored on either side. The frontend carries a byte-identical copy of this file.
- `scripts/pairing/check-spec-identity.ts` — CLI entry point for the cross-repo contract check (`npm run check`). It verifies that a set of shared files in this repo are identical to those in the paired sibling backend repo, and that the "audit twin" files (`RULES.md`, `check-clean.ts`) match as well. It is wired into `ci.yml`, into `npm run complete` (the pre-commit gate), and can be run standalone.
- `scripts/pairing/paired-backend-path.ts` — Single source of truth for how this frontend repo locates and drives its paired backend checkout (a sibling repo, `boilerplate-node-backend` by default). It resolves the backend path and the commands/limits used by the live e2e and demo profiles, so every consumer reads the same values from the real environment or `.env`.
- `scripts/pairing/spec-identity.ts` — Implements the cross-repo contract check. A fixed set of files exists identically in this (frontend) repo and the paired backend. Codegen on both sides reads the specs among them, so a silent edit in one checkout would fork what both sides believe they share, and neither CI would notice. This module lists those files and compares them against a sibling checkout. The backend carries the same list and comparison. The only part it doesn't need is `fingerprint`, because this repo can pair with either the Node or the PHP backend, and the two serialise YAML differently.

---
[[target-repo_INDEX|← target-repo index]]
