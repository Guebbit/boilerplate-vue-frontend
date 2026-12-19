---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/audit/
files: 40
updated: 2026-12-19T04:52:13.203967+00:00
---

# scripts/audit/

## Purpose

`scripts/audit/` holds the repo's audit tooling. Each audit is an agent "skill" (`<name>/SKILL.md`) that follows the shared rules in `RULES.md`. Some audits also ship deterministic helpers: scanners, candidate counters, citation checkers and capture pipelines. The helpers produce counts, candidate lists or reports, and the verdicts stay with the audit. Most helpers are report-only and never block CI.

## Key parts

- **Shared rules and tripwire**
  - `RULES.md` is the contract every `SKILL.md` starts by pointing to.
  - `check-clean.ts` is the tripwire (rule 6). It snapshots git state before an audit and reports anything changed outside the audit's run folder.
  - `run-check-clean.ts` is the thin `tsx` CLI wrapper around it.
- **Skill-only audits** (just a `SKILL.md`): `accessibility-manual`, `cast-honesty`, `comments`, `ddd-drift`, `silent-failures`, `spec-drift`, `spec-gaps`, `suite-bloat`, `ui-guidelines` (which also has `register.yaml`) and `test-honesty` (see its candidate config below).
- **`code-shape/`**
  - `scripts/shallow-candidates.ts` counts shallow-code facts using the TypeScript checker and is Vue-aware. Facts include small functions with few users, pure forwarders, unused optional parameters and files with few importers.
  - `scripts/generate-shallow-candidates.ts` is the CLI (`npm run audit:shallow`) that writes `shallow.json`.
  - `large-by-design.yaml` allowlists files that are intentionally large.
- **`css-invasive/`**: `scan.ts` is the invasive-CSS scanner shared by `npm run audit:css` and the css-invasiveness cross-cutting spec. `report.ts` is the CLI, with an optional `--json` mode, and always exits 0.
- **`design-manual/scripts/`**: a design-capture and review pipeline.
  - Capture: `capture.ts` (`npm run audit:design:capture`) runs the module a11y sweeps in capture mode via the e2e runner. `capture-scope.ts` maps a typed scope to sweep specs. `capture-matrix.ts` decides which shots each case becomes. `capture-task.ts` holds the Node-side Cypress tasks.
  - Image handling: `bands.ts` handles scroll and fixed-band arithmetic. `stitch.ts` stitches shots into pages and cuts them into tiles (it uses `pngjs`).
  - Review: `manifest.ts` defines the capture manifest. `plan-batches.ts` and `plan.ts` split shots into reviewer-sized batches. `check-report.ts` and `check.ts` verify that a report's tile and `file:line` citations resolve.
- **`test-honesty/eslint.candidates.config.ts`**: a report-only ESLint config that lists tests whose assertions are all weak (`npm run audit:test-candidates`).
- **`tier-parity/`**: `tier-parity.ts` checks that files outside `src/modules/` are identical across fork tiers. `tier-parity.yaml` lists the allowed differences with reasons. `run-tier-parity.ts` is the CLI (`npm run audit:tier-parity`). The paired frontend carries a byte-identical copy of `tier-parity.ts`.
- **`unused-locale-keys/`**: `scan.ts` finds locale keys that nothing reads. `report.ts` prints them (`npm run audit:locale-keys`).

## How it connects

The evidence supports only these relationships:

- The design-capture pipeline runs the existing module accessibility sweeps through `npm run test:e2e:serial`, so it depends on the e2e tooling in `scripts/e2e/` and the specs behind it. The sweeps already hold each route, role and `prepare` step.
- `css-invasive/scan.ts` feeds a cross-cutting spec. `ui-guidelines/register.yaml` is checked against the repo by `tests/cross-cutting/ui-guidelines-register.spec.ts`.
- `ddd-drift` cites the tier-parity audit.
- `code-shape` and the other scanners read repo source under the app code (`src/`, including `src/ui/organisms/` and `src/kernel/`). The evidence doesn't say which files they read.
- `scripts/` is the parent. The audit commands are exposed as `npm run audit:*` scripts from the repo root. `scripts/lighthouse/` and `scripts/mutation/` are sibling tooling modules. The provided evidence doesn't describe a specific interaction with them.

## Where to start

- `RULES.md`: the rules every audit follows, including the tripwire in rule 6.
- A representative skill plus its helper, for example `code-shape/SKILL.md` with `code-shape/scripts/shallow-candidates.ts`. Together they show how a deterministic counter feeds an agent's judgement.

## Connected modules
```mermaid
flowchart LR
    m_scripts_audit["scripts/audit/"]
    m_scripts["scripts/<br/>17 files"]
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

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_e2e|scripts/e2e/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_scripts_mutation|scripts/mutation/]] · [[target-repo_src_kernel|src/kernel/]] · [[target-repo_src_ui_organisms|src/ui/organisms/]]

## Files
- `scripts/audit/RULES.md` — Every `scripts/audit/*/SKILL.md` starts with "read this file and follow it".
- `scripts/audit/accessibility-manual/SKILL.md` — name: accessibility-manual
- `scripts/audit/cast-honesty/SKILL.md` — name: cast-honesty
- `scripts/audit/check-clean.ts` — The audit "tripwire" (rule 6 in `scripts/audit/RULES.md`). It snapshots the git state of one or more repos before an audit and compares it afterward, reporting anything changed outside the audit's own run folder. It lives apart from the CLI wrapper so its unit test can import it without executing it.
- `scripts/audit/code-shape/SKILL.md` — name: code-shape
- `scripts/audit/code-shape/large-by-design.yaml` — An allowlist of files that are intentionally large. The code-shape audit's Large Class step skips every file listed here. Each entry is meant to pair a repo-relative path with the reason one job needs that many lines.
- `scripts/audit/code-shape/scripts/generate-shallow-candidates.ts` — A CLI script (`npm run audit:shallow -- --out <dir> [path...]`) that builds a full TypeScript program for the repo, including Vue SFC script blocks, and runs `findShallowCandidates` on it. It writes the result to `<out>/shallow.json` inside the audit run's report folder. It is kept apart from `./shallow-candidates.ts` so that module's unit test can import the counting logic without running this script.
- `scripts/audit/code-shape/scripts/shallow-candidates.ts` — Counts the facts the `code-shape` audit uses to judge shallow code: small functions with one or two users, pure forwarders, optional parameters no caller passes, and files with one or two importers. It produces counts only; every verdict belongs to the audit (`scripts/audit/code-shape/SKILL.md`). It is built on the TypeScript checker rather than text search, so import aliases, re-exports, `obj.fn` reads off objects written `{ fn }`, and destructured names each resolve to the one function they name. Self-calls are not counted as uses. It is Vue-aware: `.vue` scripts appear in the program as virtual sources, and `relativeOf` reports them under their real `.vue` name.
- `scripts/audit/comments/SKILL.md` — name: comments
- `scripts/audit/css-invasive/SKILL.md` — name: css-invasive
- `scripts/audit/css-invasive/report.ts` — CLI entry point for `npm run audit:css`. It runs the invasive-CSS scan and prints every hit, either as a human-readable report or, with `--json`, as a single JSON document that an agent can use to plan fixes. It always exits 0 after a completed scan, because the actual gate is the css-invasiveness cross-cutting spec, not this script.
- `scripts/audit/css-invasive/scan.ts` — The invasive-CSS scanner behind `npm run audit:css` and the css-invasiveness cross-cutting spec. It gathers every automated check into one module, so they all share one gate, one `css-allow` grammar and one report. Three readers feed a single list of findings:
- `scripts/audit/ddd-drift/SKILL.md` — name: ddd-drift
- `scripts/audit/design-manual/SKILL.md` — name: design-manual
- `scripts/audit/design-manual/scripts/bands.ts` — Browser-safe arithmetic shared by the design-capture pipeline: where to scroll when shooting a tall page in viewport-sized steps, and which `position: fixed` elements count as repeating "bands" to be cut out when stitching. It is pure (no Cypress, no DOM, no disk, no image library), so it can be imported both by browser-side capture code and by an image-library-based stitcher (`pngjs`), which cannot load in the browser bundle.
- `scripts/audit/design-manual/scripts/capture-matrix.ts` — A pure function module that decides which screenshots ("shots") a sweep case or action-table row becomes in capture mode. A full cross-product of cases, sizes and themes would produce twice as many images as a reviewer can read. Each rule therefore says what a given size or theme is there to show. It uses no Cypress and no disk access, and the sweep calls it once per case at collection time.
- `scripts/audit/design-manual/scripts/capture-scope.ts` — Turns the scope a user typed for the design-manual capture into the list of accessibility-sweep specs to run. The capture reuses the existing module a11y sweeps, which already hold each route, role and `prepare` step, so a scope only selects which specs run. The file is pure: file-existence and changed-file data are passed in, so tests can stub both.
- `scripts/audit/design-manual/scripts/capture-task.ts` — The Node half of `cy.captureDesign()`. The browser can't read the screenshots Cypress wrote or write tiles, so this file provides the two operations that run in Node: stitching viewport shots into model-sized tiles, and recording manifest rows. Both are meant to be called as `cy.task`s.
- `scripts/audit/design-manual/scripts/capture.ts` — Executable script (`tsx`) behind `npm run audit:design:capture -- [scope]`. It photographs the app for the design review by running the module accessibility sweeps in capture mode through `npm run test:e2e:serial`, then merging the rows each spec wrote into a single `manifest.json` in `CAPTURE_DIR`. The scope can be empty (everything), `shell`, a module, a path, or `--diff`.
- `scripts/audit/design-manual/scripts/check-report.ts` — Pure, deterministic citation checker for the design review's findings report. A design verdict can't be machine-verified, but its citations can: the tile must be in the manifest and on disk, and a cited `file:line` must exist. The file takes a Markdown report and a lookup abstraction, and returns the failures. `check.ts` is the CLI wrapper around it.
- `scripts/audit/design-manual/scripts/check.ts` — A CLI script (`npm run audit:design:check -- <SCOPE>`) that validates the citations in a design-review report. It prints every row whose tile or `file:line` reference does not resolve and exits non-zero on any failure, so the calling skill can drop those rows and count them.
- `scripts/audit/design-manual/scripts/manifest.ts` — Defines the manifest of one design capture: what was screenshotted, from which commit, at which viewport sizes. The capture (Cypress Node tasks) writes it, and the batch planner and citation check read it. The file is mostly pure types, plus one function that merges the partial manifests written by the specs of a single run.
- `scripts/audit/design-manual/scripts/plan-batches.ts` — Pure planner that splits a design capture into batches small enough for one reviewer's context. It decides which shots go to which reviewer, bounded by an image-token budget and a tile-count budget. File I/O lives in the CLI `plan.ts`; this module does no reading or writing.
- `scripts/audit/design-manual/scripts/plan.ts` — CLI entry point (`npm run audit:design:plan -- [scope]`) that plans review batches for the most recent design capture. It reads the capture's `manifest.json`, filters shots by an optional scope, delegates batching to `planBatches`, writes the resulting batches as JSON beside the manifest, and prints one summary line per batch.
- `scripts/audit/design-manual/scripts/stitch.ts` — The pure half of the design capture. A long page can't be shot in one frame, and a vision model shrinks a tile that is too big. This module computes tile limits, stitches viewport shots into one tall page image, and cuts that image into overlapping tiles. It uses no Cypress, no browser and no disk. It works only on `pngjs` `PNG` buffers.
- `scripts/audit/run-check-clean.ts` — Executable entry point (`#!/usr/bin/env tsx`) for the audit tripwire described in `scripts/audit/RULES.md`, rule 6. It is a thin wrapper that forwards command-line arguments to `main` in `check-clean.ts` and uses its return value as the process exit code.
- `scripts/audit/silent-failures/SKILL.md` — name: silent-failures
- `scripts/audit/spec-drift/SKILL.md` — name: spec-drift
- `scripts/audit/spec-gaps/SKILL.md` — name: spec-gaps
- `scripts/audit/suite-bloat/SKILL.md` — name: suite-bloat
- `scripts/audit/test-honesty/SKILL.md` — name: test-honesty
- `scripts/audit/test-honesty/eslint.candidates.config.ts` — A report-only ESLint config for the `test-honesty` audit. It lists every `it`/`test` whose assertions are all weak, meaning they pass for almost any value. It is not part of the lint gate. It is run only by `npm run audit:test-candidates`. The output is a candidate list, not a verdict.
- `scripts/audit/tier-parity/run-tier-parity.ts` — Command-line entry point for the tier-parity check, run via `npm run audit:tier-parity` from the repo root. It prints the differences between neighbouring tiers that `tier-parity.yaml` does not explain. It is a report, not a gate.
- `scripts/audit/tier-parity/tier-parity.ts` — Implements the "tier parity" audit. Outside `src/modules/`, the files should be identical on every fork tier, except for differences that `tier-parity.yaml` names with a reason. The audit only reports. It lists differences and never edits a branch. It is run by `npm run audit:tier-parity` and cited by the ddd-drift audit. The paired frontend carries a byte-identical copy of this file.
- `scripts/audit/tier-parity/tier-parity.yaml` — Configuration for the tier-parity audit. It defines the three code tiers and lists the differences allowed between them. The rule is that every file outside `src/modules/` must be identical on every tier, except for the entries listed here. A path ending in `/` is a folder; anything else is a single file. Each allowed entry names its two tiers and gives a reason.
- `scripts/audit/ui-guidelines/SKILL.md` — name: ui-guidelines
- `scripts/audit/ui-guidelines/register.yaml` — A register of every UI-guideline check, existing and new, plus the rules the app deliberately does not apply. Each row maps one rule (mostly from a numbered "wig" guideline list) to the mechanism that enforces it. A cross-cutting spec, `tests/cross-cutting/ui-guidelines-register.spec.ts`, checks every row against the repo. A renamed lint rule or a deleted spec therefore fails that test. The audit's Step 0 reads the file.
- `scripts/audit/unused-locale-keys/SKILL.md` — name: unused-locale-keys
- `scripts/audit/unused-locale-keys/report.ts` — A small CLI entry point (run via `npm run audit:locale-keys`, using `tsx`) that prints every locale key that nothing reads. It is a report only: it always exits 0 and edits nothing, so it is not a gate for CI or other checks.
- `scripts/audit/unused-locale-keys/scan.ts` — Report-only audit that finds locale keys nothing in the app reads. Locale JSON has no compiler, so dead or misplaced keys (leftovers from refactors, or never wired to a component) can only be found by reading the source. `report.ts` prints the result. Nothing is blocked by it.

---
[[target-repo_INDEX|← target-repo index]]
