---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/
files: 27
updated: 2026-12-14T12:51:22.045506+00:00
---

# scripts/

## Purpose

`scripts/` holds the frontend repo's Node/`tsx` tooling that sits outside the app bundle. It covers repo-consistency checks (docs references, cross-repo contract identity, module headers), generators (module registry and manifest), CSS and design-lint support, the mutation-testing ratchet, and helpers for pulling nightly CI artifacts. Several files mirror counterparts in the paired backend repo. Others are shared with ESLint, specs and the CSS audit, so they are written as pure data or pure functions that load without a browser.

## Key parts

- **Script plumbing**: `cli.ts` parses `--flag value` and `--flag=value` leniently with `parseArgs`. `fail-script.ts` is an import-free top-level failure handler. `git-base.ts` provides a sanitized environment for nested `git` calls, for example when a script runs inside a git hook.
- **Modules**: `module-registry.ts` generates `src/modules.generated.ts` from the folders under `src/modules/`. `module-manifest.ts` reads each module's `module.yaml` for its `tier` tag and `dependsOn`. `spec-headers.ts` defines and checks the `// requires-module:` headers on cross-module e2e specs.
- **CSS and design**: `css-sources.ts` collects CSS from `src/styles/main.css`, SFC `<style>` blocks and the `index.html` splash style, with line mapping. `design-policy.ts` is the single file of design-lint knobs, and it is pure data. `tailwind-build.ts` compiles Tailwind classes from `main.css` without Vite.
- **`docs/`**: `check-references.ts` fails on file paths that docs claim but that no longer exist. `code-citations.ts` finds dead `docs/…` links cited outside `docs/`. `document-facts.ts` checks facts a page states about `package.json` and the API contract. `repo-references.ts` holds the shared path-existence logic, which the `local/comment-links` ESLint rule also uses.
- **`pairing/`**: `paired-backend-path.ts` is the single source for locating and driving the paired backend checkout, and it reads `.env` itself. `spec-identity.ts` and `check-spec-identity.ts` verify that the shared contract files are identical across the two repos. `audit-twin.ts` does the same for the audit files `RULES.md` and `check-clean.ts`.
- **`demo/`**: `run-backend.ts` boots the paired backend's demo profile (`npm run backend:demo`). `scratch-directory.ts` gives spawned demo backends a disk-backed `TMPDIR` and reclaims directories leaked by dead runs.
- **`mutation/`**: `run-tests.ts` is the wrapper behind `npm run test:mutation`, which launches Stryker. `baseline.ts` and `check-baseline.ts` implement and run the per-file score ratchet. `overlay.ts` merges partial runs into the full report. `pull-report.ts` downloads the nightly report and regenerates the baseline from it.
- **`testing/`**: `github-artifacts.ts` is the pure logic that picks the newest unexpired artifact from a run on `main`. `pull-artifact.ts` downloads it with `gh`. `report-results.ts` (`npm run test:report`) summarizes JSON test reports by module and by time.

## How it connects

- **Sibling script folders**: `audit/`, `contracts/`, `e2e/`, `eslint/` and `lighthouse/` build on these shared helpers. Examples are `design-policy.ts` for the lint rules and audit, `repo-references.ts` for the ESLint comment-links rule, and `github-artifacts.ts`, which the mutation and Lighthouse pull scripts share. `audit-twin.ts` guards the files under `audit/`.
- **`src/`**: The scripts read the app tree to generate and check things. `module-registry.ts` writes `src/modules.generated.ts` from `src/modules/`, and `css-sources.ts` and `tailwind-build.ts` read `src/styles/main.css` and the SFCs. `design-policy.ts` imports the theme colour maps from `src/ui/vuetify/theme`. The `src/modules/locales/` and `src/ui/organisms/` links in the graph are not described in the evidence here.
- **Repository root**: The scripts run through `npm run` entries such as `check`, `complete`, `test:mutation` and `backend:demo`. They read `package.json` and `.env`, and they check the docs and CI-related files. `check-spec-identity` runs in `ci.yml`.
- **Paired backend**: The `pairing/` and `demo/` scripts locate the sibling checkout (via `BACKEND_PATH` or sibling resolution). Several scripts here are forks or mirrors of backend scripts and are not generated from them.

## Where to start

- `scripts/pairing/paired-backend-path.ts`: this is how the repo finds and drives its backend. `demo/` and `check-spec-identity` both depend on it.
- `scripts/module-registry.ts`: this shows the "a folder is a module" convention that much of the other tooling follows. Read it together with `module-manifest.ts`.

## Connected modules
```mermaid
flowchart LR
    m_scripts["scripts/"]
    m_scripts_audit["scripts/audit/<br/>39 files"]
    m_scripts_contracts["scripts/contracts/<br/>15 files"]
    m_scripts_e2e["scripts/e2e/<br/>33 files"]
    m_scripts_eslint["scripts/eslint/<br/>16 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src["src/<br/>28 files"]
    m_src_modules_locales["src/modules/locales/<br/>44 files"]
    m_src_ui_organisms["src/ui/organisms/<br/>14 files"]
    m_scripts --- m_scripts_audit
    m_scripts --- m_scripts_contracts
    m_scripts --- m_scripts_e2e
    m_scripts --- m_scripts_eslint
    m_scripts --- m_scripts_lighthouse
    m_scripts --- m_src
    m_scripts --- m_src_modules_locales
    m_scripts --- m_src_ui_organisms
    style m_scripts stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_scripts_contracts|scripts/contracts/]] · [[target-repo_scripts_e2e|scripts/e2e/]] · [[target-repo_scripts_eslint|scripts/eslint/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_src|src/]] · [[target-repo_src_modules_locales|src/modules/locales/]] · [[target-repo_src_ui_organisms|src/ui/organisms/]]

## Files
- `scripts/cli.ts` — Small helpers for reading a script's command line (`--flag value` and `--flag=value`) using `node:util`'s `parseArgs`, instead of hand-rolled `indexOf`/`startsWith` parsing in each script. Parsing is deliberately lenient (`strict: false`): unknown flags and positionals are ignored, matching how `npm run x -- --flag` passes through extra flags.
- `scripts/css-sources.ts` — Collects all of the app's CSS into a uniform list of `CssSource` records for the stylesheet specs and the CSS audit. CSS lives in three places: `src/styles/main.css`, every SFC `<style>` block under `src/` (test folders excluded), and the splash `<style>` in `index.html`. Each source records the file line its CSS starts on, so a PostCSS node line maps back to a line in the real file.
- `scripts/demo/run-backend.ts` — A thin exec wrapper that boots the paired backend's demo profile from this repo (`npm run backend:demo`), so `start-server-and-test` or a human has a single command with the backend path already resolved. It uses the same sibling-checkout resolution as `check-spec-identity`, so both always agree on which backend the suite talks to.
- `scripts/demo/scratch-directory.ts` — Provides a disk-backed, per-run scratch directory to use as `TMPDIR` for demo backends this repo spawns. `mongodb-memory-server` writes data under `os.tmpdir()` (often a small RAM-backed tmpfs) and only cleans up on a graceful `stop()`, so killed backends leak ~200 MB each and eventually fill `/tmp`. This module moves that data to the user's cache directory and reclaims leaked directories from dead runs.
- `scripts/design-policy.ts` — The single file holding the knobs for the project's design lint rules. It is pure data (it imports only the theme's colour maps from `src/ui/vuetify/theme`), so ESLint config, the `local/*` design rules, the CSS audit and the design specs can all load it without a browser. The meaning of each knob and how to change one is documented in `docs/understand/design-system.md`.
- `scripts/docs/check-references.ts` — A CLI step of `npm run check` that verifies every file path the docs *claim* exists. `docs:build` already catches dead links between pages, but nothing caught dead *facts* (e.g. a page citing a path that no longer exists in the tree). This script sweeps the docs for such claims and fails on unresolved ones. It has minimum-count floors so a sweep that silently reads nothing cannot report a clean tree. It mirrors a script of the same name in the paired backend repo; neither is generated from the other.
- `scripts/docs/code-citations.ts` — Finds dead `docs/…` links cited outside `docs/` — in source comments, scripts, contract YAML and `.env-example`. It resolves citations the way `check-references.ts` resolves a page's own citations: the cited page must be a tracked file, and any `#anchor` must be a heading of that page. It does not judge wording, coverage or citation count. It mirrors the same-named script in the paired backend, and neither is generated from the other.
- `scripts/docs/document-facts.ts` — Pure, text-in/findings-out checks for facts a docs page states about `package.json` and the generated API contract. It needs no git tree, only a page's markdown and lists of known names, so each rule is a plain function that a spec can drive with fixtures. The caller supplies pages and name sets and reports the findings.
- `scripts/docs/repo-references.ts` — Shared machinery for deciding whether a path cited in prose or a comment still exists in this repo. It is used by the docs reference checker and the `local/comment-links` ESLint rule, so both agree on what counts as a real path. Caller-specific policies, such as `./relative` resolution under VitePress or paired-repo tokens, stay in the callers.
- `scripts/fail-script.ts` — A last-resort handler for a script's top-level promise. It reports that the script failed and sets a non-zero exit code. It has no imports, so a docs generator can use it without loading the logger, config, or Mongoose, which `<paired-backend>/scripts/run-script.ts` does load.
- `scripts/git-base.ts` — Shared helper module for scripts that spawn a nested `git`. It provides a sanitized copy of the environment so a sandboxed child `git` isn't influenced by variables inherited from an outer git process (for example, when the script runs inside a git hook).
- `scripts/module-manifest.ts` — Builds a manifest of every frontend module under `src/modules/<name>/`. For each module it reads the module's own YAML metadata file (`module.yaml` inside that module's folder) and extracts two fields: the `tier:` tag in `tags`, and `dependsOn`. These are the same two fields the paired backend keeps in its own metadata file. Metadata lives with the module folder, so deleting a module deletes its entry. Nothing else needs updating.
- `scripts/module-registry.ts` — Generates the text of `src/modules.generated.ts`, the registry of enabled domain modules, from the folders under `src/modules/` instead of a hand-maintained list. Adding a module is adding a folder, and removing one is deleting it; nothing else names it. `src/modules.ts` is the public entry point and re-exports `enabledModules` from the generated file.
- `scripts/mutation/baseline.ts` — Implements a per-file mutation-score "ratchet" on top of Stryker's JSON report. Stryker's thresholds are global (`high`/`low`/`break`), so a strong file can mask a weak one in the pooled average. This module records each file's score in a committed baseline JSON file, fails files that drop below their record, locks in improvements, and records new files explicitly (including `0`).
- `scripts/mutation/check-baseline.ts` — CLI for the per-file mutation-testing ratchet. It reads the last Stryker run's JSON report and either checks it against the committed baseline file or, with `--update`, records improvements and new files. It does not run Stryker itself, so the check is cheap and a CI job can run the mutation step and the gate separately.
- `scripts/mutation/overlay.ts` — Lays a partial Stryker run (`npm run test:mutation -- --mutate <file>`) over the whole mutation report already on disk, so `reports/mutation/` keeps one report covering every file. Because Stryker numbers tests and mutants per report, the two reports' ids would collide, so this file renumbers them. It also re-renders Stryker's HTML viewer with the merged report. The paired backend repo has a matching overlay beside its sweep merge.
- `scripts/mutation/pull-report.ts` — CLI script (`npm run test:mutation:pull`) that downloads the newest nightly mutation-testing report from GitHub and then regenerates the mutation baseline from it. The report is the single source of truth; the baseline is derived from it locally exactly as CI does, so the two cannot disagree. It requires the GitHub CLI to be logged in (`gh auth login`).
- `scripts/mutation/run-tests.ts` — Wrapper behind `npm run test:mutation` that launches Stryker (`npx stryker run`) instead of calling it bare. It adds four things a JSON config can't do: machine-specific settings from `.env`, clearing leftover sandboxes, aborting an out-of-memory restart loop early, and keeping the mutation report whole after partial (`--mutate`) runs.
- `scripts/pairing/audit-twin.ts` — Checks that the audit files `scripts/audit/RULES.md` and `scripts/audit/check-clean.ts` are identical in this repo and its sibling checkout (the frontend), so an audit rule changed on one side can't silently diverge. It is deliberately a separate file rather than a `SHARED_FILES` entry. That list covers files this repo produces and copies across, while these two are authored on either side. The frontend keeps a byte-identical copy of this file.
- `scripts/pairing/check-spec-identity.ts` — CLI entry point for the cross-repo contract check (`npm run check`). It compares the shared contract files of this repo against its paired sibling backend checkout and fails if they have drifted. It runs in `ci.yml` (which checks out the sibling and passes `BACKEND_PATH`), in `npm run complete` (the pre-commit gate), and standalone.
- `scripts/pairing/paired-backend-path.ts` — Single source of truth for how this frontend repo locates and drives its paired backend checkout. It resolves the backend path and reads the env-configured commands for resetting the live backend and booting the demo backend, so every caller agrees on which backend is meant. `npm run` does not load `.env`, so this file reads it itself.
- `scripts/pairing/spec-identity.ts` — Implements the cross-repo contract check. A fixed set of files must be identical in this (frontend) repo and the paired backend, because codegen on both sides reads them. A one-line fork would otherwise go unnoticed, since a forked spec is still valid. This module holds the list of shared files and the logic to compare them against a sibling checkout. The backend keeps the same list and comparison. The one part it doesn't need is `fingerprint`, because this repo can pair with either backend (Node or PHP), and those serialise YAML differently.
- `scripts/spec-headers.ts` — Defines the `// requires-module: a, b` header that cross-module e2e specs carry, and the check that keeps those headers accurate. The header records a fact imports can't show: which modules' data a spec borrows. This makes removing a module tractable, starting from `git grep "requires-module:.*\bnotes\b"`. See `docs/understand/modules-adding-and-deleting.md`.
- `scripts/tailwind-build.ts` — Builds Tailwind classes from `src/styles/main.css` the way Vite would, but without Vite. It compiles the entry stylesheet once using Tailwind v4's public `compile()` API, then turns any list of candidate class names into the CSS Tailwind generates for them. Candidates Tailwind doesn't recognize produce no output.
- `scripts/testing/github-artifacts.ts` — Pure selection logic for deciding which uploaded GitHub Actions artifact a `pull-*` script should download: the newest, unexpired artifact of a given name produced by a run on `main`. It is shared by the mutation report and the Lighthouse baseline. It makes no GitHub calls and writes no files.
- `scripts/testing/pull-artifact.ts` — Downloads the newest artifact uploaded by a nightly CI run and copies selected files out of it into the working tree. The nightlies have no write access and so can't commit their results. They upload them as artifacts, and this module is the GitHub half of the `pull-*` scripts that bring them back. It requires the GitHub CLI (`gh`), logged in with `gh auth login`.
- `scripts/testing/report-results.ts` — A `tsx` script (`npm run test:report`) that reads a test runner's JSON report and prints two things a raw log doesn't show: which module each failure belongs to, and where the time went. It is a fork of the backend's `scripts/testing/report-results.ts`, not kept in sync. It works because Vitest's `json` reporter emits the same shape as Jest's `--json` (`testResults[]` with `assertionResults[]`). JSON was chosen over JUnit because it needs no extra dependency and carries per-assertion durations and full failure messages.

---
[[target-repo_INDEX|← target-repo index]]
