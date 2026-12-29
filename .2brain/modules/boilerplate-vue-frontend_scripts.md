---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/
files: 26
updated: 2026-12-29T06:21:35.870265+00:00
---

# scripts/

## Purpose

`scripts/` holds the frontend repo's build-time and CI tooling: checks that run in CI and in the local commit check, generators for module metadata, helpers for CSS and design linting, docs-consistency checks, and the glue that pairs this repo with its backend checkout (Node or PHP). Most scripts are run through `npm run …` and are written to fail early on things GitHub or the compiler would only report later.

## Key parts

- **CI checks (`ci/`)**
  - `check-workflows.mts` parses every workflow and composite action with GitHub's own parser (`@actions/workflow-parser`) and enforces one Dependabot rule.
  - `known-until.ts` (`check:expiry`) warns 14 days before a "look again by" date and fails once the date has passed.
  - `licence-check.ts` reads `package-lock.json` and `.github/licence-allow.yml` and prints a markdown report of licences that need review. It never fails a build over a licence.
  - `unpushed.ts` (`check:unpushed`) is a warn-only check for commits that have waited more than a day for a push.
- **Cross-repo pairing (`pairing/`)**
  - `paired-backend-path.ts` is the single source of truth for locating and driving the backend checkout.
  - `spec-identity.ts` and `check-spec-identity.ts` (`check:pairing`) fail if the shared files differ from the backend's copies.
  - `audit-twin.ts` does the same for the audit files that either side may author.
- **Demo backend (`demo/`)**
  - `run-backend.ts` (`backend:demo`) boots the paired backend's demo profile.
  - `scratch-directory.ts` gives spawned backends a disk-backed `TMPDIR` and reclaims directories leaked by dead runs.
- **Docs checks (`docs/`)**
  - `check-references.ts` (`check:docs-links`) and `code-citations.ts` catch dead file paths and `docs/…` links.
  - `repo-references.ts` is the shared path-resolution logic, also used by the `local/comment-links` ESLint rule.
  - `document-facts.ts` holds pure checks of facts a page states about `package.json` and the API contract.
- **Modules**
  - `module-manifest.ts` builds the manifest from `src/modules/<name>/module.yaml`.
  - `module-registry.ts` generates `src/modules.ts` from the folders under `src/modules/`.
  - `spec-headers.ts` defines and validates the `// requires-module:` spec header.
- **Styling and design**
  - `css-sources.ts` collects all shipped CSS: `main.css`, SFC `<style>` blocks and the splash style in `index.html`.
  - `tailwind-build.ts` compiles Tailwind classes without Vite.
  - `design-policy.ts` holds the knobs for the design lint rules.
- **Test reporting (`testing/`)**
  - `report-results.ts` (`test:report`) gives a per-module summary of a Vitest or Jest JSON report.
  - `pull-artifact.ts` and `github-artifacts.ts` download the newest unexpired artifact from a scheduled run on `main`.
- **Small shared helpers**
  - `cli.ts` wraps `parseArgs` leniently.
  - `fail-script.ts` is a dependency-free top-level failure handler.
  - `git-base.ts` gives nested `git` calls a sanitized environment.

## How it connects

- `design-policy.ts` imports the theme colour maps from `src/ui/vuetify/theme`. It is otherwise pure data, so ESLint config, the `local/*` rules, the CSS audit and the design specs can all load it.
- `css-sources.ts` and `tailwind-build.ts` feed the CSS audit and the stylesheet and design specs, and `design-policy.ts` feeds the ESLint rules.
- `audit-twin.ts` checks `scripts/audit/RULES.md` and `scripts/audit/check-clean.ts` against the sibling backend.
- `pairing/` is the base for the demo and e2e scripts: both resolve the backend through `paired-backend-path.ts`.
- `ci/known-until.ts`, `ci/licence-check.ts` and `ci/unpushed.ts` carry byte-identical copies in the backend repo.
- `testing/github-artifacts.ts` is shared by the mutation report and the Lighthouse baseline pulls. These are the `scripts/mutation/` and `scripts/lighthouse/` neighbours.
- `repo-references.ts` is also consumed by the ESLint rules.
- Several scripts are wired into the repo root through `package.json` (`npm run …`) and `ci.yml`.

## Where to start

- `scripts/pairing/paired-backend-path.ts`: it shows how this repo finds its backend. Many other scripts depend on it.
- `scripts/cli.ts`, then any one `scripts/ci/` check: together they show the conventions the scripts follow, such as lenient argument parsing, warn-or-fail behaviour and `npm run` entry points.

## Connected modules
```mermaid
flowchart LR
    m_scripts["scripts/"]
    m_scripts_audit["scripts/audit/<br/>37 files"]
    m_scripts_contracts["scripts/contracts/<br/>15 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_eslint["scripts/eslint/<br/>16 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_src_ui_vuetify["src/ui/vuetify/<br/>5 files"]
    m_scripts --- m_scripts_audit
    m_scripts --- m_scripts_contracts
    m_scripts --- m_scripts_e2e
    m_scripts --- m_scripts_eslint
    m_scripts --- m_scripts_lighthouse
    m_scripts --- m_scripts_mutation
    m_scripts --- m_src_ui_vuetify
    style m_scripts stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] · [[boilerplate-vue-frontend_scripts_contracts|scripts/contracts/]] · [[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]] · [[boilerplate-vue-frontend_scripts_eslint|scripts/eslint/]] · [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_scripts_mutation|scripts/mutation/]] · [[boilerplate-vue-frontend_src_ui_vuetify|src/ui/vuetify/]]

## Files
- `scripts/ci/check-workflows.mts` — A CI check, run with `npm run check:workflows`, that parses every GitHub workflow and composite action with GitHub's own parser (`@actions/workflow-parser`). It also enforces one Dependabot rule that no parser or schema covers. YAML can be valid but still not a valid workflow, for example an expression that names a context the place doesn't have, or a misspelt key. GitHub only reports that after the push, so this script fails it in the commit check instead.
- `scripts/ci/known-until.ts` — A CI script (`npm run check:expiry`) that scans the repo for dates written down as "look at this again by". It warns 14 days before a date and fails once the date has passed. This means renewing an ignored finding or an exception has to be a deliberate commit. The header notes that the frontend carries a byte-identical copy of the file.
- `scripts/ci/licence-check.ts` — A CI script that reads the lockfile (`package-lock.json`) and the allow file (`.github/licence-allow.yml`) from the working directory. It prints a markdown report of the packages whose licence needs a person's review, for use as a CI job summary. It never fails a build over a licence. Findings are decisions to record. It sets a non-zero exit code only if reading or parsing the inputs fails. The header notes that the frontend carries a byte-identical copy of this file.
- `scripts/ci/unpushed.ts` — A warn-only check (`npm run check:unpushed`) that flags commits that have waited more than a day for a push to `origin`. The age is measured from the oldest commit that no `origin` branch has. It never fails the run. It is skipped under CI and when there is no `origin` remote. A comment in the file says the frontend carries a byte-identical copy.
- `scripts/cli.ts` — Shared command-line argument helpers for scripts. It wraps `node:util`'s `parseArgs` so scripts read `--flag value` and `--flag=value` consistently, instead of each hand-rolling `indexOf`/`startsWith` parsing. Parsing is deliberately lenient (`strict: false`), so unknown flags and positionals are ignored. This matches how `npm run x -- --flag` already passes along flags that npm itself adds.
- `scripts/css-sources.ts` — Collects all CSS the app ships with so the stylesheet specs and the CSS audit can analyze it. CSS lives in three places: `src/styles/main.css`, every SFC `<style>` block under `src/` (test folders excluded), and the inline splash `<style>` in `index.html`. Each source records the file line its CSS starts on, so a PostCSS node line maps back to a line in the real file.
- `scripts/demo/run-backend.ts` — A thin exec wrapper that boots the paired backend's demo profile from this repo (`npm run backend:demo`), so `start-server-and-test` or a human has a single command with the backend path already resolved. It uses the same sibling-checkout resolution as `check-spec-identity`, so both always agree on which backend the suite talks to.
- `scripts/demo/scratch-directory.ts` — Provides a disk-backed, per-run scratch directory to use as `TMPDIR` for demo backends this repo spawns. `mongodb-memory-server` writes data under `os.tmpdir()` (often a small RAM-backed tmpfs) and only cleans up on a graceful `stop()`, so killed backends leak ~200 MB each and eventually fill `/tmp`. This module moves that data to the user's cache directory and reclaims leaked directories from dead runs.
- `scripts/design-policy.ts` — The single file holding the knobs for the project's design lint rules. It is pure data (it imports only the theme's colour maps from `src/ui/vuetify/theme`), so ESLint config, the `local/*` design rules, the CSS audit and the design specs can all load it without a browser. The meaning of each knob and how to change one is documented in `docs/understand/design-system.md`.
- `scripts/docs/check-references.ts` — A CLI step of `npm run check:docs-links` that checks every file path the docs *claim* exists against the files that actually exist. `docs:build` only rejects dead links between pages. This script catches dead facts, such as a page that cites a removed path as current. It mirrors the paired backend's `scripts/docs/check-references.ts`, but each repo reads its own tree and aliases, and neither file is generated from the other. It also enforces floors so a sweep that silently reads nothing can't report a clean tree.
- `scripts/docs/code-citations.ts` — Finds dead `docs/…` links cited outside `docs/`: in source comments, scripts, contract YAML and `.env-example`. It resolves citations the way `check-references.ts` resolves a page's own citations. It checks that the cited page is tracked and that any `#anchor` is a heading of that page. It does not judge wording, coverage or how many citations exist. It mirrors the same-named file in the paired backend, and neither is generated from the other.
- `scripts/docs/document-facts.ts` — Pure, text-in/findings-out checks for facts a docs page states about `package.json` and the generated API contract. It needs no git tree, only a page's markdown and lists of known names, so each rule is a plain function that a spec can drive with fixtures. The caller supplies pages and name sets and reports the findings.
- `scripts/docs/repo-references.ts` — Shared machinery for deciding whether a path cited in prose or a comment still exists in this repo. It is used by `check-references.ts` (every `docs/*.md` page) and the `local/comment-links` ESLint rule (every `.ts` comment), so both agree on what counts as a real path. Caller-specific policies, such as VitePress `./relative` resolution and paired-repo tokens, stay in the callers.
- `scripts/fail-script.ts` — A last-resort handler for a script's top-level promise. It reports what failed and sets a non-zero exit code. It has no imports, so a docs generator can use it without loading the logger, config or Mongoose, which `<paired-backend>/scripts/run-script.ts` does load.
- `scripts/git-base.ts` — Shared helper for scripts that spawn a nested `git`. It supplies a sanitized environment so a nested `git` isn't redirected or reconfigured by `GIT_*` variables inherited from an outer process, such as a git hook.
- `scripts/module-manifest.ts` — Builds the manifest of frontend modules from each module's metadata file, `src/modules/<name>/module.yaml`. For each module it records the tier (from a single `tier:<name>` tag in `tags`) and the backend modules it may reach (`dependsOn`). Metadata sits beside each module, so deleting a module folder deletes its entry. Nothing here can go stale.
- `scripts/module-registry.ts` — Generates the text of `src/modules.ts`, the registry of enabled domain modules, from the folders under `src/modules/`. Adding a module means adding a folder, and removing one means deleting it, so no hand-maintained list names any module.
- `scripts/pairing/audit-twin.ts` — Checks that the audit files both repos keep identical (`scripts/audit/RULES.md`, `scripts/audit/check-clean.ts` and the workflow parse step) have not silently diverged from the sibling checkout. It is kept separate from the `SHARED_FILES` list. That list covers files this repo produces and copies across, while these files are authored on either side. The frontend holds a byte-identical copy of this file.
- `scripts/pairing/check-spec-identity.ts` — CLI entry point for the cross-repo contract check (`npm run check:pairing`). It confirms that a set of shared files in this repo is identical to the copies in the paired sibling backend repo, and it fails if they have drifted. It runs in `ci.yml` (which checks out the sibling and passes `BACKEND_PATH`) and in `npm run complete`, and it can also be run alone.
- `scripts/pairing/paired-backend-path.ts` — Single source of truth for how this frontend repo locates and drives its paired backend checkout (the Node or PHP twin). It resolves the backend path and reads the env-configured commands and limits for the live e2e reset and the demo backend, so every caller agrees on which backend is meant.
- `scripts/pairing/spec-identity.ts` — Implements the cross-repo contract check. A fixed set of files exists identically in both this frontend repo and the paired backend, and codegen on both sides reads the specs among them. This file lists those files and compares them against a sibling checkout, so a one-sided edit (which would still be a valid spec and pass each repo's own CI) gets caught. The backend carries the same list and comparison. The one part it doesn't share is `fingerprint`, because this repo can pair with either backend (Node or PHP), and the two serialise YAML differently.
- `scripts/spec-headers.ts` — Defines and validates the `// requires-module: a, b` header that cross-module specs carry. The header records which modules' data a spec borrows, which imports can't show. It lets someone removing a module start from `git grep "requires-module:.*\bnotes\b"`. The file also provides the check that keeps those headers accurate.
- `scripts/tailwind-build.ts` — Builds Tailwind classes from `src/styles/main.css` the way Vite would, but without Vite. It compiles the entry stylesheet once using Tailwind v4's public `compile()` API, then turns any list of candidate class names into the CSS Tailwind generates for them. Candidates Tailwind doesn't recognize produce no output.
- `scripts/testing/github-artifacts.ts` — Decides which uploaded GitHub Actions artifact a `pull-*` script should download: the newest unexpired artifact of a given name, produced by a run on this repository's own `main`. It is shared by the mutation report and the Lighthouse baseline. The module is pure. It only selects from a list, and it makes no GitHub calls and writes no files.
- `scripts/testing/pull-artifact.ts` — Downloads the newest artifact uploaded by a scheduled GitHub Actions run and copies selected files from it into the local repo. Scheduled runs have no write access, so they upload their results as artifacts instead of committing them. This file is the GitHub half of the `pull-*` scripts. It requires the GitHub CLI to be logged in (`gh auth login`).
- `scripts/testing/report-results.ts` — A CLI script (`npm run test:report`) that reads a test runner's JSON report (Vitest `json` reporter or Jest `--json`) and prints a per-module summary of suites, tests, failures and time, plus the slowest suites and tests and a list of failures named by module. It exists because raw logs and layer-shaped scripts can't say which module owns a red build or what a module's tests cost. JSON was chosen over JUnit because it needs no extra dependency and carries per-assertion durations and full failure messages.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
