---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/testing/
files: 3
updated: 2026-12-29T05:37:11.429654+00:00
---

# scripts/testing/

## Purpose

`scripts/testing/` holds the tooling around test results and CI-produced artifacts. It has two jobs. It reports test results per module. It also provides the shared logic for the `pull-*` scripts, which fetch results that scheduled GitHub Actions runs upload as artifacts. Scheduled runs have no write access, so they can't commit their results.

## Key parts

- **`report-results.ts`** is the CLI behind `npm run test:report`.
  - It reads a Jest `--json` or Vitest `json` reporter file. Both share the same shape.
  - It prints a per-module summary, the slowest suites and tests, and failures labelled by owning module.
  - It is a fork of the backend's script of the same name. The fork is not kept in step with the original and is not listed in `SHARED_FILES`.
- **`github-artifacts.ts`** is the selection policy for artifacts.
  - It picks the newest, unexpired artifact of a given name that was uploaded by a run on this repository's own `main` branch.
  - It is pure, with no network or file I/O.
  - The mutation report and the Lighthouse baseline both use it.
- **`pull-artifact.ts`** is the GitHub half of the `pull-*` scripts.
  - It downloads the newest artifact from a scheduled run and copies selected files from it into the working tree.
  - It requires the GitHub CLI (`gh`), logged in with `gh auth login`.

## How it connects

- `scripts/mutation/` and `scripts/lighthouse/` are the connected modules. Their mutation report and Lighthouse baseline pull results that scheduled runs uploaded as artifacts. The artifact-selection logic here is shared by both of them.
- The split is deliberate. `github-artifacts.ts` only decides which artifact to use. `pull-artifact.ts` does the GitHub calls and file writes.
- `report-results.ts` doesn't depend on the other two files.

## Where to start

- Read `github-artifacts.ts` first. It is short and pure, and it defines which artifacts the `pull-*` scripts trust.
- Then read `pull-artifact.ts` to see how the chosen artifact is downloaded and copied into the tree.
- Read `report-results.ts` separately if you're working on `npm run test:report`.

## Connected modules
```mermaid
flowchart LR
    m_scripts_testing["scripts/testing/"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_scripts_testing --- m_scripts_lighthouse
    m_scripts_testing --- m_scripts_mutation
    style m_scripts_testing stroke-width:3px
```

[[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_scripts_mutation|scripts/mutation/]]

## Files
- `scripts/testing/github-artifacts.ts` — Decides which uploaded GitHub Actions artifact a `pull-*` script should download: the newest, unexpired artifact of a given name that was uploaded by a run on this repository's own `main` branch. It is shared by the mutation report and the Lighthouse baseline. The file is pure (no network or file I/O); the GitHub calls and file writes happen elsewhere.
- `scripts/testing/pull-artifact.ts` — Downloads the newest artifact uploaded by a scheduled GitHub Actions run and copies selected files from it into the working tree. Scheduled runs have no write access, so they upload their results as artifacts instead of committing them. This file is the GitHub half of the `pull-*` scripts. It requires the GitHub CLI (`gh`), logged in with `gh auth login`.
- `scripts/testing/report-results.ts` — A CLI script (`npm run test:report`) that reads a test runner's JSON report (Jest `--json` or Vitest `json` reporter, which share a shape) and prints a per-module summary, the slowest suites and tests, and failures labelled by module. It exists because raw logs and the layer-shaped npm scripts can't say which module owns a failure or what a module's tests cost. It is a fork of the backend's script of the same name. The fork is not kept in step with it and is not listed in `SHARED_FILES`.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
