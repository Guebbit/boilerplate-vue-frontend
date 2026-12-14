---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/audit/
files: 40
updated: 2026-12-14T09:35:10.748249+00:00
---

# scripts/audit/

## Purpose

`scripts/audit/` holds the repo's audit tooling. Each audit is an agent "skill" (a `SKILL.md`) that follows the shared `RULES.md`. Some audits also ship deterministic helpers that gather facts or check citations. The helpers report counts and findings and leave the verdicts to the skill. Most are report-only and are not CI gates.

## Key parts

- **Shared rules and tripwire**
  - `RULES.md` is the file every `*/SKILL.md` begins by telling the agent to read and follow.
  - `check-clean.ts` implements rule 6. It snapshots one or more git repos before an audit and reports anything written outside the audit's run folder afterwards.
  - `run-check-clean.ts` is the thin `tsx` wrapper that calls `main` in `check-clean.ts`.
- **Skill folders** — one per audit: `accessibility-manual`, `cast-honesty`, `code-shape`, `comments`, `css-invasive`, `ddd-drift`, `design-manual`, `silent-failures`, `spec-drift`, `spec-gaps`, `suite-bloat`, `test-honesty`, `ui-guidelines`, `unused-locale-keys`.
- **code-shape**
  - `scripts/shallow-candidates.ts` counts shallow-code facts using the TypeScript checker: small functions with few users, pure forwarders, unused optional parameters and files with few importers. It is Vue-aware.
  - `generate-shallow-candidates.ts` is the CLI behind `npm run audit:shallow`. It writes `shallow.json`.
  - `large-by-design.yaml` is an allowlist of files exempt from the Large Class step. It is currently empty.
- **css-invasive**
  - `scan.ts` is the scanner behind `npm run audit:css` and the css-invasiveness cross-cutting spec. It reads CSS with PostCSS, SFC templates with `vue/compiler-sfc`, and `src/` scripts with the TypeScript compiler.
  - `report.ts` prints the hits as text or JSON.
- **design-manual** (`scripts/`) is the design-review capture pipeline.
  - Capture: `capture.ts` (`npm run audit:design:capture`) runs the module a11y sweeps in capture mode through `test:e2e:serial` and merges their rows into `manifest.json`. `capture-scope.ts` selects the specs to run. `capture-matrix.ts` decides which size and theme shots a case produces. `capture-task.ts` provides the Cypress Node tasks that stitch and tile images and record manifest rows.
  - Image maths: `bands.ts` handles scroll steps and fixed-element bands. `stitch.ts` stitches viewport shots into a page image and cuts overlapping tiles with `pngjs`.
  - Review: `manifest.ts` defines the manifest types. `plan-batches.ts` and `plan.ts` split a capture into reviewer batches under token and tile budgets. `check-report.ts` and `check.ts` verify a report's tile and `file:line` citations and exit non-zero on failures.
- **tier-parity** — `tier-parity.ts` and `run-tier-parity.ts` (`npm run audit:tier-parity`) report differences outside `src/modules/` between adjacent fork tiers (empty, core, shop). `tier-parity.yaml` lists the allowed differences. The report is not a gate.
- **test-honesty** — `eslint.candidates.config.ts` is a report-only ESLint config that lists tests whose assertions are all weak. It is run by `npm run audit:test-candidates`.
- **ui-guidelines** — `register.yaml` maps each Web Interface Guidelines item (`wig:N`) to the check that enforces it. It also lists the rules the app deliberately does not apply.
- **unused-locale-keys** — `scan.ts` finds locale keys that nothing reads by scanning source text. `report.ts` prints them (`npm run audit:locale-keys`).

## How it connects

- The scripts are run through `npm run audit:*` entries, which live in the repo root.
- `design-manual/scripts/capture.ts` shells out to `npm run test:e2e:serial`. It reuses the module accessibility sweeps rather than defining its own routes.
- `tests/cross-cutting/ui-guidelines-register.spec.ts` validates `ui-guidelines/register.yaml` against the repo. The css-invasiveness cross-cutting spec uses `css-invasive/scan.ts` as its gate.
- The css-invasive checks refer to `docs/understand/design-system.md`.
- `tier-parity` inspects the files outside `src/modules/` across the fork tiers. The ddd-drift audit cites it, and the paired frontend carries a byte-identical copy of `tier-parity.ts`.

## Where to start

- Read `RULES.md` first. It sets the contract every audit follows, including the tripwire in rule 6.
- Then read `code-shape/SKILL.md` alongside `code-shape/scripts/shallow-candidates.ts`. Together they show how a skill pairs with a deterministic fact-gatherer.

## Connected modules
```mermaid
flowchart LR
    m_scripts_audit["scripts/audit/"]
    m_scripts["scripts/<br/>14 files"]
    m_scripts_e2e["scripts/e2e/<br/>33 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_shared["shared/<br/>6 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_src_modules_admin_key["src/modules/admin-key/<br/>13 files"]
    m_src_modules_notes["src/modules/notes/<br/>38 files"]
    m_src_modules_site["src/modules/site/<br/>16 files"]
    m_src_ui_organisms["src/ui/organisms/<br/>14 files"]
    m_scripts_audit --- m_scripts
    m_scripts_audit --- m_scripts_e2e
    m_scripts_audit --- m_scripts_lighthouse
    m_scripts_audit --- m_shared
    m_scripts_audit --- m_src_kernel
    m_scripts_audit --- m_src_modules_admin_key
    m_scripts_audit --- m_src_modules_notes
    m_scripts_audit --- m_src_modules_site
    m_scripts_audit --- m_src_ui_organisms
    style m_scripts_audit stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_e2e|scripts/e2e/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_shared|shared/]] · [[target-repo_src_kernel|src/kernel/]] · [[target-repo_src_modules_admin-key|src/modules/admin-key/]] · [[target-repo_src_modules_notes|src/modules/notes/]] · [[target-repo_src_modules_site|src/modules/site/]] · [[target-repo_src_ui_organisms|src/ui/organisms/]]

## Files
- `scripts/audit/RULES.md` — Every `scripts/audit/*/SKILL.md` starts with "read this file and follow it".
- `scripts/audit/accessibility-manual/SKILL.md` — name: accessibility-manual
- `scripts/audit/cast-honesty/SKILL.md` — name: cast-honesty
- `scripts/audit/check-clean.ts` — The audit "tripwire" (rule 6 of `scripts/audit/RULES.md`). It takes a snapshot of one or more git repos before an audit and compares it afterwards, reporting anything written outside the audit's own run folder. It lives apart from the CLI wrapper so its unit test can import it without executing it.
- `scripts/audit/code-shape/SKILL.md` — name: code-shape
- `scripts/audit/code-shape/large-by-design.yaml` — An allowlist of files that the code-shape audit's "Large Class" step should skip because they are large on purpose. Each entry is a repo-relative path plus the reason one job needs that many lines. It is currently empty.
- `scripts/audit/code-shape/scripts/generate-shallow-candidates.ts` — A `tsx` CLI entry point for the `code-shape` audit. It builds one TypeScript program covering the app, the Vitest project and every Vue SFC, runs `findShallowCandidates` on it, and writes the result to `<out>/shallow.json`. Run it with `npm run audit:shallow -- --out <dir> [path...]`. It is kept separate from `shallow-candidates.ts` so that file's unit test can import the counting logic without triggering this script's side effects.
- `scripts/audit/code-shape/scripts/shallow-candidates.ts` — Counts the facts the `code-shape` audit uses to judge shallow code: small functions with one or two users, pure forwarders, optional parameters no caller passes, and files with one or two importers. It produces counts only; every verdict belongs to the audit (`scripts/audit/code-shape/SKILL.md`). It is built on the TypeScript checker rather than text search, so import aliases, re-exports, `obj.fn` reads off objects written `{ fn }`, and destructured names each resolve to the one function they name. Self-calls are not counted as uses. It is Vue-aware: `.vue` scripts appear in the program as virtual sources, and `relativeOf` reports them under their real `.vue` name.
- `scripts/audit/comments/SKILL.md` — name: comments
- `scripts/audit/css-invasive/SKILL.md` — name: css-invasive
- `scripts/audit/css-invasive/report.ts` — CLI entry point for `npm run audit:css`. It runs the invasive-CSS scan and prints every hit, either as a human-readable report or, with `--json`, as a single JSON document that an agent can use to plan fixes. It always exits 0 after a completed scan, because the actual gate is the css-invasiveness cross-cutting spec, not this script.
- `scripts/audit/css-invasive/scan.ts` — The invasive-CSS scanner behind `npm run audit:css` and the css-invasiveness cross-cutting spec. It gathers every automated check in one module so they share a single gate and a single `css-allow` grammar. Three readers feed one list of findings: CSS (`main.css`, SFC `<style>` blocks, the `index.html` splash) parsed with PostCSS and postcss-selector-parser; SFC templates parsed with `vue/compiler-sfc`; and scripts under `src/`, read with the TypeScript compiler for their string literals. The template checks live here rather than in ESLint for the same reason. Background is in `docs/understand/design-system.md`.
- `scripts/audit/ddd-drift/SKILL.md` — name: ddd-drift
- `scripts/audit/design-manual/SKILL.md` — name: design-manual
- `scripts/audit/design-manual/scripts/bands.ts` — Browser-safe arithmetic shared by the design-capture pipeline: where to scroll when shooting a tall page in viewport-sized steps, and which `position: fixed` elements count as repeating "bands" to be cut out when stitching. It is pure (no Cypress, no DOM, no disk, no image library), so it can be imported both by browser-side capture code and by an image-library-based stitcher (`pngjs`), which cannot load in the browser bundle.
- `scripts/audit/design-manual/scripts/capture-matrix.ts` — A pure function module that decides which screenshots ("shots") a sweep case or action-table row becomes in capture mode. A full cross-product of cases, sizes and themes would produce twice as many images as a reviewer can read. Each rule therefore says what a given size or theme is there to show. It uses no Cypress and no disk access, and the sweep calls it once per case at collection time.
- `scripts/audit/design-manual/scripts/capture-scope.ts` — Turns the scope a user typed (empty, `shell`, a module name, a path, or `--diff`) into the list of Cypress accessibility-sweep specs the design-manual capture should run. The capture reuses the existing module a11y sweeps, which already hold every route, role and `prepare` step, so a scope is only a selection of those specs. The file is pure: the file-system check and the list of changed files are passed in.
- `scripts/audit/design-manual/scripts/capture-task.ts` — The Node half of `cy.captureDesign()`. The browser can neither read the screenshots Cypress wrote nor write image tiles, so this file provides two Cypress task implementations: one stitches viewport shots into a full-page image and cuts it into model-sized tiles, the other records manifest rows to disk.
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
- `scripts/audit/tier-parity/tier-parity.ts` — Report-only audit that checks the files outside `src/modules/` are identical across every fork tier, except for differences that `tier-parity.yaml` explicitly allows with a reason. It never edits a branch. It is run by `npm run audit:tier-parity` and cited by the ddd-drift audit. The paired frontend carries a byte-identical copy of this file.
- `scripts/audit/tier-parity/tier-parity.yaml` — Configuration for the tier-parity audit, read by `tier-parity.ts`. It defines the three tiers of the codebase (empty, core, shop) and the exact file differences allowed between adjacent tiers. The rule it encodes: files outside `src/modules/` must be identical on every tier, apart from what this file lists.
- `scripts/audit/ui-guidelines/SKILL.md` — name: ui-guidelines
- `scripts/audit/ui-guidelines/register.yaml` — A register of every check in the UI-guideline group: one row per rule, covering existing and new checks, plus rules the app deliberately does not apply. It maps each Web Interface Guidelines item (`wig:N`) to the mechanism that enforces it. `tests/cross-cutting/ui-guidelines-register.spec.ts` validates every row against the repo, so a renamed lint rule or a deleted spec fails there. The audit's Step 0 reads the file.
- `scripts/audit/unused-locale-keys/SKILL.md` — name: unused-locale-keys
- `scripts/audit/unused-locale-keys/report.ts` — A small CLI entry point (run via `npm run audit:locale-keys`, using `tsx`) that prints every locale key that nothing reads. It is a report only: it always exits 0 and edits nothing, so it is not a gate for CI or other checks.
- `scripts/audit/unused-locale-keys/scan.ts` — Report-only audit that finds locale keys nothing in the app reads. Locale JSON files have no compiler, so unused keys (refactor leftovers or never-wired keys) can only be found by scanning source text. This module does the scan. `report.ts` prints the result, and nothing here blocks anything.

---
[[target-repo_INDEX|← target-repo index]]
