---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/audit/
files: 37
updated: 2026-12-29T06:21:48.990408+00:00
---

# scripts/audit/

## Purpose

`scripts/audit/` holds the repo's audit toolkit. Each audit is an agent "skill" (a `SKILL.md`) that reviews one quality dimension of the codebase, such as code shape, test honesty or design. The folder also holds the TypeScript helpers that give those audits raw, deterministic facts: scanners, candidate generators, a screenshot-capture pipeline and a tripwire. The scripts only gather and count evidence. Verdicts belong to the skills, and most of the tools are report-only rather than gates.

## Key parts

- **Rules and skills**
  - `RULES.md` is the shared contract. Every `*/SKILL.md` starts with "read this file and follow it".
  - Skills are `accessibility-manual`, `cast-honesty`, `code-shape`, `comments`, `css-invasive`, `ddd-drift`, `design-manual`, `silent-failures`, `spec-drift`, `spec-gaps`, `suite-bloat`, `test-honesty`, `ui-guidelines` and `unused-locale-keys`.
- **Tripwire**
  - `check-clean.ts` snapshots each git repo before an audit and compares it afterwards. It reports any write outside the audit's own run folder (rule 6 of `RULES.md`).
  - `run-check-clean.ts` is the executable entry point. It reports a write after the fact and does not prevent one.
- **code-shape**
  - `scripts/shallow-candidates.ts` counts shallow-code facts using the TypeScript checker. These include small functions with few users, pure forwarders, unused optional parameters and files with one or two importers.
  - `scripts/generate-shallow-candidates.ts` builds the TS program, including `.vue` script blocks. It writes `shallow.json` and runs via `npm run audit:shallow`.
  - `large-by-design.yaml` is an allowlist of intentionally large files. It is currently empty.
- **css-invasive**
  - `scan.ts` runs all the invasive-CSS checks under one `css-allow` grammar. The css-invasiveness cross-cutting spec shares it.
  - `report.ts` is the `npm run audit:css` CLI. It prints a human-readable report or `--json`, and always exits 0 after a completed scan.
- **design-manual capture pipeline** (`design-manual/scripts/`)
  - Capture:
    - `capture.ts` is the `npm run audit:design:capture` entry. It runs the module accessibility sweeps in capture mode and merges per-spec rows into one manifest.
    - `capture-scope.ts` maps a typed scope to the sweep specs to run.
    - `capture-matrix.ts` chooses which sizes and themes each case is shot at.
    - `capture-task.ts` holds the Node-side Cypress tasks. One stitches shots into tiles and the other records manifest rows.
  - Pure helpers:
    - `bands.ts` computes scroll positions and the fixed "bands" to cut out.
    - `stitch.ts` stitches viewport shots and cuts them into model-sized tiles.
  - Manifest and planning:
    - `manifest.ts` defines the manifest types and `mergeManifests`.
    - `plan-batches.ts` and `plan.ts` split shots into reviewer-sized batches.
  - Citation checking:
    - `check-report.ts` and `check.ts` verify that a findings report's tile and `file:line` citations are real. `check.ts` exits 1 on failures.
- **test-honesty**
  - `eslint.candidates.config.ts` is a report-only ESLint config that flags tests whose assertions are all weak. It runs via `npm run audit:test-candidates` and is not part of the lint gate.
- **ui-guidelines**
  - `register.yaml` maps each Web Interface Guidelines rule (`wig:NN`) to the mechanism that enforces it. `tests/cross-cutting/ui-guidelines-register.spec.ts` checks every row against the repo.
- **unused-locale-keys**
  - `scan.ts` finds locale keys nothing reads by scanning source text. `report.ts` prints the result (`npm run audit:locale-keys`) and always exits 0.

## How it connects

- The design capture reuses the existing module accessibility sweeps and runs them through `npm run test:e2e:serial`. It relies on the Cypress e2e setup, which is likely where `scripts/e2e/` comes in. The Cypress Node tasks live in `capture-task.ts`.
- The tools are wired into the root `package.json` as `npm run audit:*` scripts. They are executed with `tsx`, so they sit alongside other tooling under `scripts/`.
- The code-shape tooling analyses the app's TypeScript and Vue sources, and the locale and CSS scanners read source text. The graph links `src/kernel/` and `src/ui/organisms/`, but the evidence here doesn't say how.
- `css-invasive/scan.ts` and `ui-guidelines/register.yaml` are checked by cross-cutting specs under `tests/`, so a broken rule fails in the test suite.
- No relationship to `scripts/lighthouse/` or `scripts/mutation/` is evident from these files.

## Where to start

- Read `RULES.md` first. It sets the rules every audit follows, including the tripwire.
- Then read `code-shape/SKILL.md` with `code-shape/scripts/shallow-candidates.ts`. Together they show the pattern most audits share: a script gathers facts and the skill makes the judgement.

## Connected modules
```mermaid
flowchart LR
    m_scripts_audit["scripts/audit/"]
    m_scripts["scripts/<br/>26 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_src_ui_organisms["src/ui/organisms/<br/>14 files"]
    m_scripts_audit --- m_scripts
    m_scripts_audit --- m_scripts_e2e
    m_scripts_audit --- m_scripts_lighthouse
    m_scripts_audit --- m_scripts_mutation
    m_scripts_audit --- m_src_kernel
    m_scripts_audit --- m_src_ui_organisms
    style m_scripts_audit stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts|scripts/]] · [[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]] · [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_scripts_mutation|scripts/mutation/]] · [[boilerplate-vue-frontend_src_kernel|src/kernel/]] · [[boilerplate-vue-frontend_src_ui_organisms|src/ui/organisms/]]

## Files
- `scripts/audit/RULES.md` — Every `scripts/audit/*/SKILL.md` starts with "read this file and follow it".
- `scripts/audit/accessibility-manual/SKILL.md` — name: accessibility-manual
- `scripts/audit/cast-honesty/SKILL.md` — name: cast-honesty
- `scripts/audit/check-clean.ts` — The audit "tripwire" (rule 6 of `scripts/audit/RULES.md`). It reports whether an audit wrote anything outside its own run folder. It records a snapshot of each git repo before the audit and compares it with a second snapshot afterwards. It is kept separate from the runner so its unit test can import it without running it.
- `scripts/audit/code-shape/SKILL.md` — name: code-shape
- `scripts/audit/code-shape/large-by-design.yaml` — An allowlist of files that the code-shape audit's "Large Class" step should skip because their size is intentional. Each entry records a repo-relative path and the reason one job needs that many lines. It currently holds no entries.
- `scripts/audit/code-shape/scripts/generate-shallow-candidates.ts` — Executable `tsx` script (`npm run audit:shallow -- --out <dir> [path...]`) that runs the `code-shape` audit's shallow-candidate analysis and writes the result to `<out>/shallow.json`. It builds one TypeScript program covering the app, the Vitest project, and every `.vue` file's script block, then hands it to `findShallowCandidates`. It is kept apart from `shallow-candidates.ts` so that file's unit test can import the counting logic without running this script.
- `scripts/audit/code-shape/scripts/shallow-candidates.ts` — Computes the raw facts the `code-shape` audit uses to judge shallow code: small functions with one or two users, pure forwarders, optional parameters no caller passes, and files with one or two importers. It only counts; every verdict belongs to the audit (`scripts/audit/code-shape/SKILL.md`). It is built on the TypeScript checker rather than text search, so import aliases, re-exports, `obj.fn` reads off `{ fn }` objects and destructured names each resolve to the one function they name. Vue SFCs are handled through virtual sources the generator builds.
- `scripts/audit/comments/SKILL.md` — name: comments
- `scripts/audit/css-invasive/SKILL.md` — name: css-invasive
- `scripts/audit/css-invasive/report.ts` — A `tsx` CLI (`npm run audit:css`) that runs the invasive-CSS scan and prints every hit. By default it prints a human-readable report. With `--json` it prints one JSON document, so an agent can plan fixes from it. It exits 0 after a completed scan, because the real gate is the css-invasiveness cross-cutting spec, not this script.
- `scripts/audit/css-invasive/scan.ts` — The invasive-CSS scanner behind `npm run audit:css` and the css-invasiveness cross-cutting spec. It runs every automated check in one module so they share a single gate and a single `css-allow` grammar. Three readers feed one list of findings:
- `scripts/audit/ddd-drift/SKILL.md` — name: ddd-drift
- `scripts/audit/design-manual/SKILL.md` — name: design-manual
- `scripts/audit/design-manual/scripts/bands.ts` — Holds the pure arithmetic shared by both halves of the design capture: where to scroll to shoot a tall page, and which `position: fixed` elements count as repeating "bands" to cut out. It is kept free of Cypress, the DOM, disk, and any image library. The browser-side capture code can't load `pngjs`, which the stitcher needs, so the shared numbers live here.
- `scripts/audit/design-manual/scripts/capture-matrix.ts` — A pure function module that decides which screenshots ("shots") each sweep case or action-table row becomes in capture mode. A full cross-product of cases × sizes × themes would produce more images than a reviewer can read, so each rule picks only the sizes and themes that show something useful. It has no Cypress and no disk access. The sweep calls it once per case at collection time.
- `scripts/audit/design-manual/scripts/capture-scope.ts` — Turns the scope argument a person typed for the design-manual capture into the list of accessibility-sweep spec files to run. The capture reuses the existing module a11y sweeps, which already hold every route, role and `prepare` step, so a scope only selects which specs run. The file is pure: file-system and git information are passed in, so tests can stub both.
- `scripts/audit/design-manual/scripts/capture-task.ts` — The Node half of `cy.captureDesign()`. The browser can't read the screenshots Cypress wrote or write tiles, so this file provides the two Cypress task implementations: one stitches viewport shots into model-sized tiles, the other records a manifest row per shot.
- `scripts/audit/design-manual/scripts/capture.ts` — CLI entry script (`npm run audit:design:capture -- [scope]`) that photographs the app for the design review. It runs the module accessibility sweeps in capture mode through `npm run test:e2e:serial`, then merges the rows each spec wrote into a single manifest file (`manifest`) in `CAPTURE_DIR`. Each run replaces the previous one whole, and the manifest records which scope it covers.
- `scripts/audit/design-manual/scripts/check-report.ts` — Pure, deterministic citation checker for design-review findings reports. A design verdict can't be machine-verified, but its citations can: the tile must be in the manifest and on disk, and the `file:line` must point at a real line. This file parses the markdown findings tables and reports every citation that doesn't hold. `check.ts` is the CLI wrapper around it.
- `scripts/audit/design-manual/scripts/check.ts` — CLI script behind `npm run audit:design:check -- <SCOPE>`. It validates the citations in a design review report. It checks that each row's screenshot tile exists in the capture manifest and that each `file:line` reference points to a real file and line. It prints every row that fails. It exits 1 on any failure so the calling skill can drop those rows and count them.
- `scripts/audit/design-manual/scripts/manifest.ts` — Defines the manifest of one design capture: what was shot, from which commit, and at which sizes. The capture (Cypress Node tasks) writes it. The batch planner and the citation check read it. The file holds only types, two directory constants, and the `mergeManifests` function, which combines the parts of one run.
- `scripts/audit/design-manual/scripts/plan-batches.ts` — Pure planner that splits a design capture (a list of screenshot "shots", each with tiles) into batches small enough for one reviewer's context. The file-reading/writing CLI lives separately in `plan.ts`; this module does no I/O.
- `scripts/audit/design-manual/scripts/plan.ts` — CLI entry point (`npm run audit:design:plan -- [scope]`, run via `tsx`) that plans the review batches for the most recent design capture. It reads the capture's manifest file, filters the shots by an optional scope, delegates batching to `planBatches`, writes the batches file next to the manifest and prints a summary line per batch.
- `scripts/audit/design-manual/scripts/stitch.ts` — The pure half of the design capture pipeline. A long page can't be shot in one frame, and a vision model shrinks images that are too large. This module therefore computes how the page is stitched from viewport shots and then cut into model-friendly tiles. It uses no Cypress, browser, or disk access. It only operates on `pngjs` `PNG` buffers.
- `scripts/audit/run-check-clean.ts` — Executable entry point (`#!/usr/bin/env tsx`) for the audit tripwire described in `scripts/audit/RULES.md`, rule 6. It forwards command-line arguments to `main` in `check-clean.ts` and uses the return value as the process exit code. It reports a write after the fact; it does not prevent one.
- `scripts/audit/silent-failures/SKILL.md` — name: silent-failures
- `scripts/audit/spec-drift/SKILL.md` — name: spec-drift
- `scripts/audit/spec-gaps/SKILL.md` — name: spec-gaps
- `scripts/audit/suite-bloat/SKILL.md` — name: suite-bloat
- `scripts/audit/test-honesty/SKILL.md` — name: test-honesty
- `scripts/audit/test-honesty/eslint.candidates.config.ts` — A report-only ESLint config for the `test-honesty` audit. It flags every `it(...)`/`test(...)` whose assertions are all weak, meaning matchers that pass for almost any value. It is not part of the lint gate and runs only via `npm run audit:test-candidates`. The gate's own rules refuse a conditional, a missing and a duplicate-titled `expect`.
- `scripts/audit/ui-guidelines/SKILL.md` — name: ui-guidelines
- `scripts/audit/ui-guidelines/register.yaml` — A register with one row per UI-guideline check, covering existing checks, new ones and the rules the app does not apply. Each row maps a Web Interface Guidelines rule (`wig:NN`) to the mechanism that enforces it. `tests/cross-cutting/ui-guidelines-register.spec.ts` checks every row against the repo, so a renamed rule or a deleted spec fails there. The audit's Step 0 reads the file.
- `scripts/audit/unused-locale-keys/SKILL.md` — name: unused-locale-keys
- `scripts/audit/unused-locale-keys/report.ts` — A small CLI entry point (run via `npm run audit:locale-keys`, using `tsx`) that prints every locale key that nothing reads. It is a report, not a gate: it always exits 0 and edits nothing.
- `scripts/audit/unused-locale-keys/scan.ts` — Report-only audit that finds locale keys nothing in the app reads: dead leftovers from refactors, or keys never wired to a component. Locale JSON has no compiler, so this scans the source text. It never blocks anything, and `report.ts` prints its result.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
