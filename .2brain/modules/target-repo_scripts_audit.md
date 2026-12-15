---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/audit/
files: 39
updated: 2026-12-14T12:51:34.180621+00:00
---

# scripts/audit/

## Purpose

`scripts/audit/` holds the repo's recurring code-quality audits. Most audits are agent "skills", each a `SKILL.md` in its own folder. Every one starts with "read `RULES.md` and follow it". Some audits come with deterministic helpers, such as scanners, report CLIs, candidate generators and allowlists, so the agent judges evidence instead of searching by hand. The helpers are mostly report-only. They print findings and exit 0, and the real gates live elsewhere (for example in cross-cutting specs).

## Key parts

- **`RULES.md` and the tripwire.** `RULES.md` holds the rules shared by all audits. Rule 6 is the tripwire: `check-clean.ts` snapshots git state and file contents before an audit and reports afterwards any writes outside the audit's own run folder. `run-check-clean.ts` is the executable wrapper. The tripwire reports a write after the fact and does not prevent it.
- **Skill folders (`*/SKILL.md`).** These cover accessibility-manual, cast-honesty, code-shape, comments, css-invasive, ddd-drift, design-manual, silent-failures, spec-drift, spec-gaps, suite-bloat, test-honesty, ui-guidelines and unused-locale-keys.
- **`code-shape/`.** `scripts/shallow-candidates.ts` uses the TypeScript checker to count shallow-code facts: small functions with few users, pure forwarders, unused optional parameters, and files with one or two importers. It only counts, and the audit makes every verdict. `generate-shallow-candidates.ts` is the CLI (`npm run audit:shallow`) and writes `shallow.json`. `large-by-design.yaml` is an allowlist for the Large Class step and is currently empty.
- **`css-invasive/`.** `scan.ts` is the invasive-CSS scanner. It shares one gate, one `css-allow` grammar and one report with the css-invasiveness cross-cutting spec. `report.ts` is the `npm run audit:css` CLI, with an optional `--json` mode.
- **`design-manual/scripts/`.** This is a screenshot-and-review pipeline.
  - Capture: `capture.ts` (CLI) resolves a scope with `capture-scope.ts` to Cypress a11y sweep specs and runs them in capture mode. `capture-matrix.ts` picks sizes and themes per case, and `bands.ts` picks scroll offsets and fixed bands. `capture-task.ts` (Node side) and `stitch.ts` stitch the viewport shots and cut them into tiles. `manifest.ts` defines and merges the manifest.
  - Planning: `plan.ts` and `plan-batches.ts` split the shots into reviewer-sized batches.
  - Citation check: `check.ts` and `check-report.ts` verify that each finding's tile and `file:line` citation resolves.
- **`test-honesty/eslint.candidates.config.ts`.** This is a report-only ESLint config that flags tests whose assertions are all weak. It runs via `npm run audit:test-candidates`.
- **`tier-parity/`.** `tier-parity.ts` and `run-tier-parity.ts` (`npm run audit:tier-parity`) report differences in files outside `src/modules/` across the fork tiers (branches). Differences named with a reason in a YAML config are excluded. The ddd-drift audit cites this check.
- **`ui-guidelines/register.yaml`.** This maps each numbered guideline (`wig:N`) to the check that enforces it, or records that the app deliberately skips it. The audit's Step 0 reads it, and `tests/cross-cutting/ui-guidelines-register.spec.ts` validates every row against the repo.
- **`unused-locale-keys/`.** `scan.ts` finds locale keys that nothing reads, using permissive text heuristics. `report.ts` is the `npm run audit:locale-keys` CLI. It always exits 0.

## How it connects

- The design-manual capture reuses the existing Cypress accessibility-sweep specs, which hold every route, role and `prepare` step. `capture.ts` runs them through `npm run test:e2e:serial`, so it depends on the e2e tooling in `scripts/e2e/` and the specs it drives.
- `unused-locale-keys` scans source against locale JSON, so it relates to `src/modules/locales/` and the app code under `src/`. `tier-parity` explicitly excludes `src/modules/`.
- The code-shape and css-invasive scanners read app source (`src/`), and the ui-guidelines register is checked by a cross-cutting spec at the repo root.
- Each audit is exposed as an `npm run audit:*` script defined at the repository root, and the files here run through `tsx`.
- The listed dependencies `scripts/lighthouse/`, `src/modules/account/` and `src/ui/organisms/` have no relationship documented in the files above.

## Where to start

- `RULES.md`: it sets the shared contract (including the tripwire) that every audit follows.
- A single `SKILL.md`, such as `code-shape/SKILL.md`. Then read its paired helper (`shallow-candidates.ts`) to see how an audit divides the counting done in code from the judgement left to the agent.

## Connected modules
```mermaid
flowchart LR
    m_scripts_audit["scripts/audit/"]
    m_scripts["scripts/<br/>27 files"]
    m_scripts_e2e["scripts/e2e/<br/>33 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src["src/<br/>28 files"]
    m_src_modules_account["src/modules/account/<br/>99 files"]
    m_src_modules_locales["src/modules/locales/<br/>44 files"]
    m_src_ui_organisms["src/ui/organisms/<br/>14 files"]
    m_scripts_audit --- m_scripts
    m_scripts_audit --- m_scripts_e2e
    m_scripts_audit --- m_scripts_lighthouse
    m_scripts_audit --- m_src
    m_scripts_audit --- m_src_modules_account
    m_scripts_audit --- m_src_modules_locales
    m_scripts_audit --- m_src_ui_organisms
    style m_scripts_audit stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_e2e|scripts/e2e/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_src|src/]] · [[target-repo_src_modules_account|src/modules/account/]] · [[target-repo_src_modules_locales|src/modules/locales/]] · [[target-repo_src_ui_organisms|src/ui/organisms/]]

## Files
- `scripts/audit/RULES.md` — Every `scripts/audit/*/SKILL.md` starts with "read this file and follow it".
- `scripts/audit/accessibility-manual/SKILL.md` — name: accessibility-manual
- `scripts/audit/cast-honesty/SKILL.md` — name: cast-honesty
- `scripts/audit/check-clean.ts` — The audit "tripwire" (rule 6 in `scripts/audit/RULES.md`). It snapshots the git state and file contents of one or more repos before an audit, then compares afterwards to report anything written outside the audit's own run folder. It is kept separate from its CLI wrapper so the unit test can import it without executing it.
- `scripts/audit/code-shape/SKILL.md` — name: code-shape
- `scripts/audit/code-shape/large-by-design.yaml` — An allowlist of files that the code-shape audit's Large Class step should skip because their size is intentional. Each entry records a repo-relative path and the reason one job needs that many lines. It is currently empty.
- `scripts/audit/code-shape/scripts/generate-shallow-candidates.ts` — CLI entry point (`npm run audit:shallow -- --out <dir> [path...]`) for the `code-shape` audit. It builds a single TypeScript program covering the app, the Vitest project, and every Vue SFC's script block, runs `findShallowCandidates` over it, and writes the result to `<out>/shallow.json`. It is kept separate from the shallow-candidates module so that module's unit test can import the counting logic without running this script.
- `scripts/audit/code-shape/scripts/shallow-candidates.ts` — Computes the raw facts the `code-shape` audit uses to judge shallow code: small functions with one or two users, pure forwarders, optional parameters no caller passes, and files with one or two importers. It only counts; every verdict belongs to the audit (`scripts/audit/code-shape/SKILL.md`). It is built on the TypeScript checker rather than text search, so import aliases, re-exports, `obj.fn` reads off `{ fn }` objects and destructured names each resolve to the one function they name. Vue SFCs are handled through virtual sources the generator builds.
- `scripts/audit/comments/SKILL.md` — name: comments
- `scripts/audit/css-invasive/SKILL.md` — name: css-invasive
- `scripts/audit/css-invasive/report.ts` — A `tsx` CLI (`npm run audit:css`) that runs the invasive-CSS scan and prints every hit. By default it prints a human-readable report. With `--json` it prints one JSON document, so an agent can plan fixes from it. It exits 0 after a completed scan, because the real gate is the css-invasiveness cross-cutting spec, not this script.
- `scripts/audit/css-invasive/scan.ts` — The invasive-CSS scanner behind `npm run audit:css` and the css-invasiveness cross-cutting spec. It gathers every automated check in one module so they share one gate, one `css-allow` grammar and one report. Three readers feed a single list of findings:
- `scripts/audit/ddd-drift/SKILL.md` — name: ddd-drift
- `scripts/audit/design-manual/SKILL.md` — name: design-manual
- `scripts/audit/design-manual/scripts/bands.ts` — Browser-safe, pure arithmetic shared by the design capture. It decides which scroll offsets to shoot for a page and which `position: fixed` elements count as repeating top/bottom "bands". It exists separately because `design-capture.ts` runs in the browser bundle, while the stitcher needs `pngjs`, which can't load there. The file has no Cypress, DOM, disk or image-library dependency.
- `scripts/audit/design-manual/scripts/capture-matrix.ts` — A pure function module that decides which screenshots ("shots") each sweep case or action-table row becomes in capture mode. A full cross-product of cases × sizes × themes would produce more images than a reviewer can read, so each rule picks only the sizes and themes that show something useful. It has no Cypress and no disk access. The sweep calls it once per case at collection time.
- `scripts/audit/design-manual/scripts/capture-scope.ts` — Turns the scope a person typed (an argument for the design-manual capture) into the list of Cypress accessibility-sweep specs to run. The capture reuses the existing module a11y sweeps, which already hold every route, role and `prepare` step, so a scope is only a choice of which specs to run. The file is pure: the file system (`exists`) and git (`changedFiles`) are passed in, so tests can stand in for both.
- `scripts/audit/design-manual/scripts/capture-task.ts` — The Node half of the design-capture flow. The browser can't read the screenshots Cypress wrote or write tiles to disk, so this file provides two functions that run on the Node side. One stitches viewport shots into a full-page image and cuts it into model-sized tiles. The other records the shot's manifest row.
- `scripts/audit/design-manual/scripts/capture.ts` — CLI entry point (`npm run audit:design:capture -- [scope]`) that photographs the app for the design review. It resolves a scope into e2e spec paths, runs those accessibility sweeps in capture mode through `npm run test:e2e:serial`, and merges the rows each spec wrote into a single manifest file (`manifest.json`) in `CAPTURE_DIR`.
- `scripts/audit/design-manual/scripts/check-report.ts` — Pure, deterministic citation checker for design-review findings reports. A design verdict can't be machine-verified, but its citations can: the tile must be in the manifest and on disk, and the `file:line` must point at a real line. This file parses the markdown findings tables and reports every citation that doesn't hold. `check.ts` is the CLI wrapper around it.
- `scripts/audit/design-manual/scripts/check.ts` — A CLI script (run via `npm run audit:design:check -- <SCOPE>`) that validates the citations in a design review report. It prints every report row whose tile or `file:line` reference does not resolve, and exits 1 on any failure so the calling skill can drop those rows and count them.
- `scripts/audit/design-manual/scripts/manifest.ts` — Defines the manifest of one design capture: what was shot, from which commit, and at which sizes. The capture (Cypress Node tasks) writes it. The batch planner and the citation check read it. The file holds only types, two directory constants, and the `mergeManifests` function, which combines the parts of one run.
- `scripts/audit/design-manual/scripts/plan-batches.ts` — Pure planner that splits a design capture (a list of screenshot "shots", each with tiles) into batches small enough for one reviewer's context. The file-reading/writing CLI lives separately in `plan.ts`; this module does no I/O.
- `scripts/audit/design-manual/scripts/plan.ts` — CLI entry point (`npm run audit:design:plan -- [scope]`, run via `tsx`) that plans the review batches for the most recent design capture. It reads the capture's manifest file, filters the shots by an optional scope, delegates batching to `planBatches`, writes a batches file next to the manifest, and prints a summary line per batch.
- `scripts/audit/design-manual/scripts/stitch.ts` — The pure half of the design capture pipeline. A long page can't be shot in one frame, and a vision model shrinks images that are too large. This module therefore computes how the page is stitched from viewport shots and then cut into model-friendly tiles. It uses no Cypress, browser, or disk access. It only operates on `pngjs` `PNG` buffers.
- `scripts/audit/run-check-clean.ts` — Executable entry point (`#!/usr/bin/env tsx`) for the audit tripwire described in `scripts/audit/RULES.md`, rule 6. It forwards command-line arguments to `main` in `check-clean.ts` and uses the return value as the process exit code. It reports a write after the fact; it does not prevent one.
- `scripts/audit/silent-failures/SKILL.md` — name: silent-failures
- `scripts/audit/spec-drift/SKILL.md` — name: spec-drift
- `scripts/audit/spec-gaps/SKILL.md` — name: spec-gaps
- `scripts/audit/suite-bloat/SKILL.md` — name: suite-bloat
- `scripts/audit/test-honesty/SKILL.md` — name: test-honesty
- `scripts/audit/test-honesty/eslint.candidates.config.ts` — A report-only ESLint config for the `test-honesty` audit. It flags every `it(...)`/`test(...)` whose assertions are all weak, meaning matchers that pass for almost any value. It is not part of the lint gate and runs only via `npm run audit:test-candidates`. The gate's own rules refuse a conditional, a missing and a duplicate-titled `expect`.
- `scripts/audit/tier-parity/run-tier-parity.ts` — Command-line entry point for the tier-parity check, run via `npm run audit:tier-parity` from the repo root. It prints the differences between neighbouring tiers that the tier-parity config does not explain. It is a report only, so it exits 0 whatever it finds.
- `scripts/audit/tier-parity/tier-parity.ts` — Report-only audit that checks that the files outside `src/modules/` are identical across the fork tiers (branches), except for differences that a YAML config file names with a reason. It never edits a branch. It is run by `npm run audit:tier-parity` and cited by the ddd-drift audit. The paired frontend carries a byte-identical copy of this file.
- `scripts/audit/ui-guidelines/SKILL.md` — name: ui-guidelines
- `scripts/audit/ui-guidelines/register.yaml` — A register of the UI-guideline checks. It has one row per check, both existing and new, plus the rules the app deliberately does not apply. Each row maps a numbered guideline (`wig:N`) to the mechanism that enforces it. The audit's Step 0 reads it. `tests/cross-cutting/ui-guidelines-register.spec.ts` checks every row against the repo, so a renamed rule or a deleted spec fails there.
- `scripts/audit/unused-locale-keys/SKILL.md` — name: unused-locale-keys
- `scripts/audit/unused-locale-keys/report.ts` — A small CLI entry point (run via `npm run audit:locale-keys`, using `tsx`) that prints every locale key that nothing reads. It is a report, not a gate: it always exits 0 and edits nothing.
- `scripts/audit/unused-locale-keys/scan.ts` — Report-only audit that finds locale keys nothing in the app reads. Locale JSON has no compiler, so dead or misplaced keys (leftovers from refactors, or never wired to a component) can only be found by scanning source text. `report.ts` prints the result; nothing here blocks anything, so the heuristics are deliberately permissive.

---
[[target-repo_INDEX|← target-repo index]]
