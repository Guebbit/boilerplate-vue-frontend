---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/audit/
files: 39
updated: 2026-12-19T06:51:42.543182+00:00
---

# scripts/audit/

## Purpose

`scripts/audit/` holds the repository's audit toolkit. Each audit is a `SKILL.md` that an agent follows, and the audits that need machine-computed facts have helper scripts beside them. The shared ground rules are in `RULES.md`, and every `SKILL.md` starts by telling the agent to read that file. Most scripts only report or count. The verdicts are left to the audit or to a person.

## Key parts

- **`RULES.md` and the tripwire** (`check-clean.ts`, `run-check-clean.ts`): `RULES.md` holds the rules every audit follows. Rule 6 is the tripwire. It snapshots each git repo before and after an audit and reports any write outside the audit's own run folder. It reports after the fact and does not prevent the write.
- **Audit skills** (`*/SKILL.md`): one per audit. They are accessibility-manual, cast-honesty, code-shape, comments, css-invasive, ddd-drift, design-manual, silent-failures, spec-drift, spec-gaps, suite-bloat, test-honesty, ui-guidelines and unused-locale-keys.
- **`code-shape/`**:
  - `scripts/shallow-candidates.ts` counts shallow-code facts using the TypeScript checker. It counts small functions with one or two users, pure forwarders, optional parameters no caller passes, and files with one or two importers.
  - `scripts/generate-shallow-candidates.ts` is the `npm run audit:shallow` runner. It builds the program, including Vue script blocks, and writes `shallow.json`.
  - `large-by-design.yaml` lists files that are allowed to be large.
- **`css-invasive/`**: `scan.ts` runs the automated invasive-CSS checks. It shares one gate and one `css-allow` grammar with the css-invasiveness cross-cutting spec. `report.ts` is the `npm run audit:css` CLI, with an optional `--json` mode.
- **`design-manual/scripts/`**: the screenshot-and-review pipeline.
  - Capture: `capture.ts` runs the module accessibility sweeps in capture mode. `capture-scope.ts` turns the scope argument into the sweep specs to run. `capture-matrix.ts` picks which sizes and themes to shoot.
  - Image processing: `bands.ts` handles scroll offsets and fixed bands. `stitch.ts` stitches viewport shots and cuts them into model-sized tiles. `capture-task.ts` provides the Cypress Node tasks that write the tiles and manifest rows.
  - Planning: `manifest.ts` defines the capture manifest. `plan-batches.ts` and `plan.ts` split the shots into reviewer-sized batches.
  - Checking: `check-report.ts` and `check.ts` verify that each tile and `file:line` citation in a findings report resolves.
- **`test-honesty/eslint.candidates.config.ts`**: a report-only ESLint config that flags tests whose assertions are all weak. It runs through `npm run audit:test-candidates` and is not part of the lint gate.
- **`tier-parity/`**: `tier-parity.ts` and `run-tier-parity.ts` check that files outside `src/modules/` match across fork tiers, except for differences the tier-parity config explains. It is report-only, and the ddd-drift audit cites it.
- **`ui-guidelines/register.yaml`**: maps each numbered guideline (`wig:N`) to the mechanism that enforces it. `tests/cross-cutting/ui-guidelines-register.spec.ts` checks every row against the repo.
- **`unused-locale-keys/`**: `scan.ts` finds locale keys that nothing reads by scanning source text. `report.ts` is the `npm run audit:locale-keys` CLI. It always exits 0.

## How it connects

- **Repository root and `scripts/`**: every runner is a `tsx` script exposed as an `npm run audit:*` command. The tripwire works on the repo's git state.
- **`scripts/e2e/`**: `design-manual` capture reuses the module accessibility sweeps and runs them through `npm run test:e2e:serial`. The Cypress tasks in `capture-task.ts` write the tiles and manifest.
- **`src/` and `src/modules/`**: the audits read application source. `tier-parity` explicitly leaves `src/modules/` out of its comparison. The design capture's sweeps cover module routes, and `unused-locale-keys` scans source against locale JSON (`src/modules/locales/`).
- **Cross-cutting specs**: some scripts share a gate with specs outside this directory, namely the css-invasiveness spec and the ui-guidelines register spec.

## Where to start

- `RULES.md`: the rules every audit follows, including the tripwire.
- `code-shape/SKILL.md`, or any other `SKILL.md`. It shows how an audit pairs its instructions with a helper script such as `shallow-candidates.ts`.

## Connected modules
```mermaid
flowchart LR
    m_scripts_audit["scripts/audit/"]
    m_scripts["scripts/<br/>25 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_src["src/<br/>28 files"]
    m_src_modules_account["src/modules/account/<br/>99 files"]
    m_src_modules_locales["src/modules/locales/<br/>44 files"]
    m_src_ui_organisms["src/ui/organisms/<br/>14 files"]
    m_scripts_audit --- m_scripts
    m_scripts_audit --- m_scripts_e2e
    m_scripts_audit --- m_scripts_lighthouse
    m_scripts_audit --- m_scripts_mutation
    m_scripts_audit --- m_src
    m_scripts_audit --- m_src_modules_account
    m_scripts_audit --- m_src_modules_locales
    m_scripts_audit --- m_src_ui_organisms
    style m_scripts_audit stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_e2e|scripts/e2e/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_scripts_mutation|scripts/mutation/]] · [[target-repo_src|src/]] · [[target-repo_src_modules_account|src/modules/account/]] · [[target-repo_src_modules_locales|src/modules/locales/]] · [[target-repo_src_ui_organisms|src/ui/organisms/]]

## Files
- `scripts/audit/RULES.md` — Every `scripts/audit/*/SKILL.md` starts with "read this file and follow it".
- `scripts/audit/accessibility-manual/SKILL.md` — name: accessibility-manual
- `scripts/audit/cast-honesty/SKILL.md` — name: cast-honesty
- `scripts/audit/check-clean.ts` — The audit "tripwire" (rule 6 of `scripts/audit/RULES.md`). It reports whether an audit wrote anything outside its own run folder. It records a snapshot of each git repo before the audit and compares it with a second snapshot afterwards. It is kept separate from the runner so its unit test can import it without running it.
- `scripts/audit/code-shape/SKILL.md` — name: code-shape
- `scripts/audit/code-shape/large-by-design.yaml` — An allowlist of files that are intentionally large. The code-shape audit's Large Class step skips every file listed here. Each entry is meant to pair a repo-relative path with the reason one job needs that many lines.
- `scripts/audit/code-shape/scripts/generate-shallow-candidates.ts` — Executable `tsx` script (`npm run audit:shallow -- --out <dir> [path...]`) that runs the `code-shape` audit's shallow-candidate analysis and writes the result to `<out>/shallow.json`. It builds one TypeScript program covering the app, the Vitest project, and every `.vue` file's script block, then hands it to `findShallowCandidates`. It is kept apart from `shallow-candidates.ts` so that file's unit test can import the counting logic without running this script.
- `scripts/audit/code-shape/scripts/shallow-candidates.ts` — Computes the raw facts the `code-shape` audit uses to judge shallow code: small functions with one or two users, pure forwarders, optional parameters no caller passes, and files with one or two importers. It only counts; every verdict belongs to the audit (`scripts/audit/code-shape/SKILL.md`). It is built on the TypeScript checker rather than text search, so import aliases, re-exports, `obj.fn` reads off `{ fn }` objects and destructured names each resolve to the one function they name. Vue SFCs are handled through virtual sources the generator builds.
- `scripts/audit/comments/SKILL.md` — name: comments
- `scripts/audit/css-invasive/SKILL.md` — name: css-invasive
- `scripts/audit/css-invasive/report.ts` — A `tsx` CLI (`npm run audit:css`) that runs the invasive-CSS scan and prints every hit. By default it prints a human-readable report. With `--json` it prints one JSON document, so an agent can plan fixes from it. It exits 0 after a completed scan, because the real gate is the css-invasiveness cross-cutting spec, not this script.
- `scripts/audit/css-invasive/scan.ts` — The invasive-CSS scanner behind `npm run audit:css` and the css-invasiveness cross-cutting spec. It runs every automated check in one module so they share a single gate and a single `css-allow` grammar. Three readers feed one list of findings:
- `scripts/audit/ddd-drift/SKILL.md` — name: ddd-drift
- `scripts/audit/design-manual/SKILL.md` — name: design-manual
- `scripts/audit/design-manual/scripts/bands.ts` — Browser-safe, pure arithmetic shared by the design capture. It decides which scroll offsets to shoot for a page and which `position: fixed` elements count as repeating top/bottom "bands". It exists separately because `design-capture.ts` runs in the browser bundle, while the stitcher needs `pngjs`, which can't load there. The file has no Cypress, DOM, disk or image-library dependency.
- `scripts/audit/design-manual/scripts/capture-matrix.ts` — A pure function module that decides which screenshots ("shots") each sweep case or action-table row becomes in capture mode. A full cross-product of cases × sizes × themes would produce more images than a reviewer can read, so each rule picks only the sizes and themes that show something useful. It has no Cypress and no disk access. The sweep calls it once per case at collection time.
- `scripts/audit/design-manual/scripts/capture-scope.ts` — Turns the scope argument a person typed for the design-manual capture into the list of accessibility-sweep spec files to run. The capture reuses the existing module a11y sweeps, which already hold every route, role and `prepare` step, so a scope only selects which specs run. The file is pure: file-system and git information are passed in, so tests can stub both.
- `scripts/audit/design-manual/scripts/capture-task.ts` — The Node half of `cy.captureDesign()`. The browser can't read the screenshots Cypress wrote or write tiles, so this file provides the two Cypress task implementations: one stitches viewport shots into model-sized tiles, the other records a manifest row per shot.
- `scripts/audit/design-manual/scripts/capture.ts` — CLI entry script (`npm run audit:design:capture -- [scope]`) that photographs the app for the design review. It runs the module accessibility sweeps in capture mode through `npm run test:e2e:serial`, then merges the rows each spec wrote into a single manifest file (`manifest`) in `CAPTURE_DIR`. Each run replaces the previous one whole, and the manifest records which scope it covers.
- `scripts/audit/design-manual/scripts/check-report.ts` — Pure, deterministic citation checker for design-review findings reports. A design verdict can't be machine-verified, but its citations can: the tile must be in the manifest and on disk, and the `file:line` must point at a real line. This file parses the markdown findings tables and reports every citation that doesn't hold. `check.ts` is the CLI wrapper around it.
- `scripts/audit/design-manual/scripts/check.ts` — CLI script behind `npm run audit:design:check -- <SCOPE>`. It checks the citations in a design review report. For each row, it verifies that the referenced screenshot tile and the `file:line` reference both resolve. It prints the rows that fail and exits non-zero, so the calling skill can drop those rows and count them.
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
- `scripts/audit/tier-parity/run-tier-parity.ts` — Command-line entry point for the tier-parity check, run with `npm run audit:tier-parity` from the repo root. It prints the differences between neighbouring tiers that the tier-parity config does not explain. It is a report, not a gate.
- `scripts/audit/tier-parity/tier-parity.ts` — Checks that the files outside `src/modules/` are the same on every fork tier, except for differences that the tier-parity config names with a reason. It only reports. It never edits a branch. It runs through `npm run audit:tier-parity` and is cited by the ddd-drift audit. The paired frontend carries a byte-identical copy of this file.
- `scripts/audit/ui-guidelines/SKILL.md` — name: ui-guidelines
- `scripts/audit/ui-guidelines/register.yaml` — A register of the UI-guideline checks. It has one row per check, both existing and new, plus the rules the app deliberately does not apply. Each row maps a numbered guideline (`wig:N`) to the mechanism that enforces it. The audit's Step 0 reads it. `tests/cross-cutting/ui-guidelines-register.spec.ts` checks every row against the repo, so a renamed rule or a deleted spec fails there.
- `scripts/audit/unused-locale-keys/SKILL.md` — name: unused-locale-keys
- `scripts/audit/unused-locale-keys/report.ts` — A small CLI entry point (run via `npm run audit:locale-keys`, using `tsx`) that prints every locale key that nothing reads. It is a report, not a gate: it always exits 0 and edits nothing.
- `scripts/audit/unused-locale-keys/scan.ts` — Report-only audit that finds locale keys nothing in the app reads: dead leftovers from refactors, or keys never wired to a component. Locale JSON has no compiler, so this scans the source text. It never blocks anything, and `report.ts` prints its result.

---
[[target-repo_INDEX|← target-repo index]]
