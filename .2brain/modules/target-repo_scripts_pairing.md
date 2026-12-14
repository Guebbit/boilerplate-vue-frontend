---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/pairing/
files: 4
updated: 2026-12-14T09:36:11.818302+00:00
---

# scripts/pairing/

## Purpose

This module keeps the frontend repo and its paired backend checkout (the Node/TypeScript or PHP twin) in agreement. It locates the sibling backend, runs the cross-repo contract check that fails when shared files diverge, and holds the settings other scripts use to drive that backend.

## Key parts

- **Contract check** (`spec-identity.ts`, `check-spec-identity.ts`)
  - `spec-identity.ts` holds the fixed list of files that must be identical in both repos, plus the logic that compares them against a sibling checkout.
  - It also has a `fingerprint` step, which only the frontend needs. This repo can pair with either backend, and the two backends do not serialise YAML identically.
  - `check-spec-identity.ts` is the CLI entry point (`npm run check`). It runs the shared-file comparison and the audit-twin comparison. It is wired into `ci.yml` and `npm run complete` (the pre-commit gate), and it can also be run standalone.
- **Audit twin** (`audit-twin.ts`)
  - Checks that `scripts/audit/RULES.md` and `scripts/audit/check-clean.ts` are identical in both repos.
  - These files are authored on either side. That is why they are kept out of the `SHARED_FILES` list, which covers files this repo produces and copies across.
  - The frontend carries a byte-identical copy of this file.
- **Backend location and control** (`paired-backend-path.ts`)
  - It is the single source of truth for finding the paired backend checkout, using `BACKEND_PATH`.
  - It reads the commands and limits that `.env` or the environment declare for resetting, booting and sharding the backend, so every consumer agrees on which backend it means.

## How it connects

- `scripts/audit/` is not in the dependency list. Even so, `audit-twin.ts` compares two of its files, `RULES.md` and `check-clean.ts`, against the sibling checkout.
- The check runs from the repository root through `npm run check`, `npm run complete` and `ci.yml`. It reads `.env` for `BACKEND_PATH` and the backend commands.
- `scripts/` and `scripts/e2e/` are listed as dependencies. The documented purpose of `paired-backend-path.ts` is to give every consumer one shared answer about which backend is in use. Neither the e2e scripts nor the other `scripts/` files are named as users of it in the evidence, so that link is not confirmed.
- `scripts/docs/` is also listed as a dependency. The evidence does not say how it relates to this module.
- The backend repo carries the same shared-file list and comparison, which is what makes the check symmetric.

## Where to start

- `spec-identity.ts`: it defines the shared-file list and the comparison, which is the core of the contract.
- `check-spec-identity.ts`: it is short and shows how the pieces run together as `npm run check`.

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
- `scripts/pairing/paired-backend-path.ts` — Single source of truth for how this frontend repo locates and drives its paired backend checkout (the Node/TypeScript or PHP twin). It resolves the backend path and reads the commands and limits that `.env` / the environment declare for resetting, booting and sharding, so every consumer agrees on which backend it means.
- `scripts/pairing/spec-identity.ts` — Implements the cross-repo contract check. A fixed set of files exists identically in both this (frontend) repo and the paired backend, and codegen on both sides reads the specs among them. A one-line edit in one checkout would silently fork what both sides believe they share, and neither CI would notice. This file holds the list of shared files and the logic to compare them against a sibling checkout. The backend carries the same list and comparison. The exception is `fingerprint`, which this repo needs because it can pair with either backend (chosen via `.env`'s `BACKEND_PATH`), and the two backends do not serialise YAML identically.

---
[[target-repo_INDEX|← target-repo index]]
