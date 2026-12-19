---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/
files: 25
updated: 2026-12-19T06:51:30.752079+00:00
---

# scripts/

## Purpose

`scripts/` holds the frontend repo's standalone tooling: CI checks, docs and reference checkers, the cross-repo pairing checks against the backend, demo-backend helpers, CSS and Tailwind analysis helpers, module registry generation and test-report tooling. Most files are run through `npm run` scripts, and the rest are small libraries shared by those scripts, by ESLint rules and by specs.

## Key parts

- **CI checks (`ci/`)**
  - `check-workflows.mts` parses `.github` workflows and composite actions with GitHub's own parser. It surfaces invalid workflows in the commit check instead of after the push.
  - `known-until.ts` (`check:expiry`) warns 14 days ahead of recorded review-by dates and fails once one has passed.
  - `unpushed.ts` (`check:unpushed`) only warns about commits that have waited more than a day for a push. It is skipped under CI.
- **Pairing with the backend (`pairing/`)**
  - `paired-backend-path.ts` is the single source for locating and driving the sibling backend checkout. It reads the backend path and the reset and demo commands from `.env`.
  - `spec-identity.ts` and `check-spec-identity.ts` (`check:pairing`) verify that a fixed set of shared files is identical in both repos.
  - `audit-twin.ts` does the same for the audit files that either repo may author.
- **Docs checks (`docs/`)**
  - `check-references.ts` (`check:docs-links`) checks that file paths cited in docs exist.
  - `code-citations.ts` finds dead `docs/…` links cited from outside `docs/`.
  - `document-facts.ts` holds pure checks of facts about `package.json` and the API contract.
  - `repo-references.ts` holds the path-existence primitives. It is shared with the `local/comment-links` lint rule.
- **Modules**
  - `module-manifest.ts` reads each module's tier and `dependsOn` from `src/modules/<name>/module.yaml`.
  - `module-registry.ts` generates `src/modules.ts` from the folders under `src/modules/`.
  - `spec-headers.ts` defines and checks the `// requires-module:` header on cross-module specs.
- **Styling and design**
  - `design-policy.ts` is pure data holding the design-lint knobs. ESLint, the CSS audit and the design specs all read it.
  - `css-sources.ts` collects all shipped CSS and records start lines.
  - `tailwind-build.ts` compiles Tailwind classes from `src/styles/main.css` without Vite.
- **Demo backend (`demo/`)**
  - `run-backend.ts` (`backend:demo`) boots the paired backend's demo profile.
  - `scratch-directory.ts` gives demo backends a disk-backed `TMPDIR` and reclaims directories leaked by dead runs.
- **Testing helpers (`testing/`)**
  - `report-results.ts` (`test:report`) summarizes Jest or Vitest JSON reports per module.
  - `pull-artifact.ts` and `github-artifacts.ts` download the newest unexpired artifact from a run on `main`. `github-artifacts.ts` is the pure selection logic.
- **Shared utilities**
  - `cli.ts` is lenient `parseArgs` wrapping.
  - `git-base.ts` gives nested `git` calls a sanitized environment.
  - `fail-script.ts` is a dependency-free top-level failure handler.

## How it connects

- **Repository root:** the scripts are wired up as `npm run` entries (`check:workflows`, `check:expiry`, `check:unpushed`, `check:pairing`, `check:docs-links`, `backend:demo`, `test:report`). `check:pairing` also runs in `ci.yml` and in `npm run complete`. `check-workflows.mts` reads the root `.github` folder, and the docs checkers read the root docs and `package.json`.
- **`src/` and `src/modules/locales/`:** `module-registry.ts` writes `src/modules.ts`. `module-manifest.ts` reads `src/modules/*/module.yaml`. `css-sources.ts` reads `src/styles/main.css` and the SFC style blocks. `design-policy.ts` imports the theme colour maps from `src/ui/vuetify/theme`.
- **Sibling `scripts/` subfolders (`audit/`, `contracts/`, `e2e/`, `eslint/`, `lighthouse/`, `mutation/`):** these are separate script groups that sit alongside these files and reuse them.
  - `eslint/` uses `design-policy.ts` and `repo-references.ts`.
  - The CSS audit uses `design-policy.ts` and `css-sources.ts`.
  - `audit-twin.ts` guards `scripts/audit/` files.
  - `pull-artifact.ts` serves the mutation report and the Lighthouse baseline.
- **Paired backend:** several files mirror or are checked against counterparts in the sibling backend, including `check-references.ts`, `code-citations.ts` and `known-until.ts`. Some are kept byte-identical, and none is generated from another.

## Where to start

- `scripts/pairing/paired-backend-path.ts` shows how the repo finds and drives its backend. The demo and pairing scripts all build on it.
- `scripts/ci/known-until.ts` is a small, self-contained example of the check-script pattern: it has a clear header, warns ahead of a date and fails after it. Read it next.

## Connected modules
```mermaid
flowchart LR
    m_scripts["scripts/"]
    m_scripts_audit["scripts/audit/<br/>39 files"]
    m_scripts_contracts["scripts/contracts/<br/>15 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_eslint["scripts/eslint/<br/>16 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_src["src/<br/>28 files"]
    m_src_modules_locales["src/modules/locales/<br/>44 files"]
    m_scripts --- m_scripts_audit
    m_scripts --- m_scripts_contracts
    m_scripts --- m_scripts_e2e
    m_scripts --- m_scripts_eslint
    m_scripts --- m_scripts_lighthouse
    m_scripts --- m_scripts_mutation
    m_scripts --- m_src
    m_scripts --- m_src_modules_locales
    style m_scripts stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_scripts_contracts|scripts/contracts/]] · [[target-repo_scripts_e2e|scripts/e2e/]] · [[target-repo_scripts_eslint|scripts/eslint/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_scripts_mutation|scripts/mutation/]] · [[target-repo_src|src/]] · [[target-repo_src_modules_locales|src/modules/locales/]]

## Files
- `scripts/ci/check-workflows.mts` — A CI check, run via `npm run check:workflows`, that parses every GitHub workflow and composite action in the repo's `.github` folder with GitHub's own parser (`@actions/workflow-parser`). It catches YAML that is valid but not a valid workflow, such as an expression naming a context that isn't available or a misspelt key. GitHub would otherwise only reject these after the push. The check surfaces them in the commit check instead.
- `scripts/ci/known-until.ts` — A CI script (`npm run check:expiry`) that reads dates the repo has written down for revisiting, such as ignored security findings or exceptions with a "review by" day. It warns 14 days ahead and fails once a date has passed. Renewing a date therefore has to be a deliberate commit. The header says the frontend carries a byte-identical copy of this file.
- `scripts/ci/unpushed.ts` — A warn-only check (`npm run check:unpushed`) that flags commits that have waited more than a day for a push to `origin`. The age is measured from the oldest commit that no `origin` branch has. It never fails the run. It is skipped under CI and when there is no `origin` remote. A comment in the file says the frontend carries a byte-identical copy.
- `scripts/cli.ts` — Shared command-line argument helpers for scripts. It wraps `node:util`'s `parseArgs` so scripts read `--flag value` and `--flag=value` consistently, instead of each hand-rolling `indexOf`/`startsWith` parsing. Parsing is deliberately lenient (`strict: false`), so unknown flags and positionals are ignored. This matches how `npm run x -- --flag` already passes along flags that npm itself adds.
- `scripts/css-sources.ts` — Collects all CSS the app ships with so the stylesheet specs and the CSS audit can analyze it. CSS lives in three places: `src/styles/main.css`, every SFC `<style>` block under `src/` (test folders excluded), and the inline splash `<style>` in `index.html`. Each source records the file line its CSS starts on, so a PostCSS node line maps back to a line in the real file.
- `scripts/demo/run-backend.ts` — A thin exec wrapper that boots the paired backend's demo profile from this repo (`npm run backend:demo`), so `start-server-and-test` or a human has a single command with the backend path already resolved. It uses the same sibling-checkout resolution as `check-spec-identity`, so both always agree on which backend the suite talks to.
- `scripts/demo/scratch-directory.ts` — Provides a disk-backed, per-run scratch directory to use as `TMPDIR` for demo backends this repo spawns. `mongodb-memory-server` writes data under `os.tmpdir()` (often a small RAM-backed tmpfs) and only cleans up on a graceful `stop()`, so killed backends leak ~200 MB each and eventually fill `/tmp`. This module moves that data to the user's cache directory and reclaims leaked directories from dead runs.
- `scripts/design-policy.ts` — The single file holding the knobs for the project's design lint rules. It is pure data (it imports only the theme's colour maps from `src/ui/vuetify/theme`), so ESLint config, the `local/*` design rules, the CSS audit and the design specs can all load it without a browser. The meaning of each knob and how to change one is documented in `docs/understand/design-system.md`.
- `scripts/docs/check-references.ts` — A CLI step of `npm run check:docs-links` that checks every file path the docs *claim* exists against the files that actually exist. `docs:build` only rejects dead links between pages. This script catches dead facts, such as a page that cites a removed path as current. It mirrors the paired backend's `scripts/docs/check-references.ts`, but each repo reads its own tree and aliases, and neither file is generated from the other. It also enforces floors so a sweep that silently reads nothing can't report a clean tree.
- `scripts/docs/code-citations.ts` — Finds dead `docs/…` links cited outside `docs/`: in source comments, scripts, contract YAML and `.env-example`. It resolves citations the way `check-references.ts` resolves a page's own citations. It checks that the cited page is tracked and that any `#anchor` is a heading of that page. It does not judge wording, coverage or how many citations exist. It mirrors the same-named file in the paired backend, and neither is generated from the other.
- `scripts/docs/document-facts.ts` — Pure, text-in/findings-out checks for facts a docs page states about `package.json` and the generated API contract. It needs no git tree, only a page's markdown and lists of known names, so each rule is a plain function that a spec can drive with fixtures. The caller supplies pages and name sets and reports the findings.
- `scripts/docs/repo-references.ts` — Shared machinery for deciding whether a path cited in prose or in a comment still exists in this repo. It is used by `check-references.ts` (every `docs/*.md` page) and the `local/comment-links` lint rule (every `.ts` comment), so both agree on what counts as a real path. Policies that differ by caller stay in the callers, such as VitePress `./relative` resolution and paired-repo tokens for pages. This file holds only the primitives.
- `scripts/fail-script.ts` — A last-resort handler for a script's top-level promise. It reports what failed and sets a non-zero exit code. It has no imports, so a docs generator can use it without loading the logger, config or Mongoose, which `<paired-backend>/scripts/run-script.ts` does load.
- `scripts/git-base.ts` — Shared helper for every script that spawns a nested `git`. It builds a sanitized copy of the process environment, so a nested `git` isn't redirected or reconfigured by `GIT_*` variables inherited from an outer process such as a git hook.
- `scripts/module-manifest.ts` — Loads each frontend module's tier and allowed sibling dependencies from a per-module metadata file, `src/modules/<name>/module.yaml`. The metadata lives with the module folder, so deleting a module deletes its entry and nothing goes stale. It reads the same two fields (the `tier:` tag in `tags`, and `dependsOn`) that the paired backend keeps in its own metadata file.
- `scripts/module-registry.ts` — Generates the text of `src/modules.ts`, the registry of enabled domain modules, from the folders under `src/modules/`. Adding a module means adding a folder, and removing one means deleting it, so no hand-maintained list names any module.
- `scripts/pairing/audit-twin.ts` — Checks that the audit files both repos keep identical (`scripts/audit/RULES.md`, `scripts/audit/check-clean.ts` and the workflow parse step) have not silently diverged from the sibling checkout. It is kept separate from the `SHARED_FILES` list. That list covers files this repo produces and copies across, while these files are authored on either side. The frontend holds a byte-identical copy of this file.
- `scripts/pairing/check-spec-identity.ts` — CLI entry point for the cross-repo contract check (`npm run check:pairing`). It confirms that a set of shared files in this repo is identical to the copies in the paired sibling backend repo, and it fails if they have drifted. It runs in `ci.yml` (which checks out the sibling and passes `BACKEND_PATH`) and in `npm run complete`, and it can also be run alone.
- `scripts/pairing/paired-backend-path.ts` — Single source of truth for how this frontend repo locates and drives its paired backend checkout. It resolves the backend path and reads the env-configured commands for resetting the live backend and booting the demo backend, so every caller agrees on which backend is meant. `npm run` does not load `.env`, so this file reads it itself.
- `scripts/pairing/spec-identity.ts` — Implements the cross-repo contract check. A fixed set of files exists identically in both this frontend repo and the paired backend, and codegen on both sides reads the specs among them. This file lists those files and compares them against a sibling checkout, so a one-sided edit (which would still be a valid spec and pass each repo's own CI) gets caught. The backend carries the same list and comparison. The one part it doesn't share is `fingerprint`, because this repo can pair with either backend (Node or PHP), and the two serialise YAML differently.
- `scripts/spec-headers.ts` — Defines the `// requires-module: a, b` header that cross-module specs carry, and the check that keeps it accurate. The header is a one-line fact that imports cannot show: which modules' data a spec borrows. It also gives a starting point when removing a module by hand (`git grep "requires-module:.*\bnotes\b"`). Further guidance is in `docs/understand/modules-adding-and-deleting.md`.
- `scripts/tailwind-build.ts` — Builds Tailwind classes from `src/styles/main.css` the way Vite would, but without Vite. It compiles the entry stylesheet once using Tailwind v4's public `compile()` API, then turns any list of candidate class names into the CSS Tailwind generates for them. Candidates Tailwind doesn't recognize produce no output.
- `scripts/testing/github-artifacts.ts` — Decides which uploaded GitHub Actions artifact a `pull-*` script should download: the newest unexpired artifact of a given name, produced by a run on `main`. It is shared by the mutation report and the Lighthouse baseline. The module is pure. It does no GitHub calls and writes no files.
- `scripts/testing/pull-artifact.ts` — Downloads the newest artifact uploaded by a scheduled GitHub Actions run and copies chosen files from it into the local checkout. It is the GitHub half of the `pull-*` scripts. Scheduled runs have no write access, so they upload their results as artifacts instead of committing them. Requires the GitHub CLI, logged in with `gh auth login`.
- `scripts/testing/report-results.ts` — A CLI script (`npm run test:report`) that reads a test runner's JSON report (Jest `--json` or Vitest `json` reporter, which share a shape) and prints a per-module summary: tests, failures and time. It also lists the slowest suites and tests, and names each failure by module. It exists because the other test tooling is layer-shaped (`test:unit`, `test:contract`, CI jobs) and can't say which module owns a red build or what a module's tests cost.

---
[[target-repo_INDEX|← target-repo index]]
