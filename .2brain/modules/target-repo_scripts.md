---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/
files: 17
updated: 2026-12-19T04:52:01.955099+00:00
---

# scripts/

## Purpose

`scripts/` holds the repo's developer and CI tooling: checks that run in CI or locally, generators for module metadata, shared helpers for other scripts, and wrappers for running the paired backend in demo mode. Most of it is plain TypeScript run through `npm run` commands. Larger tool families live in subfolders such as `audit/`, `docs/`, `e2e/` and `mutation/`.

## Key parts

- **CI checks (`ci/`)**
  - `check-workflows.mts` (`npm run check:workflows`) parses `.github` workflows and composite actions with GitHub's `@actions/workflow-parser`. It catches files that are valid YAML but invalid workflows, before the push.
  - `known-until.ts` (`npm run check:expiry`) reads the "review by" dates the repo has written down, such as ignored security findings. It warns 14 days ahead and fails once a date has passed.
  - `unpushed.ts` (`npm run check:unpushed`) only warns about commits that have waited more than a day for a push. It never fails, and it is skipped under CI or when there is no `origin`.
  - The headers of `known-until.ts` and `unpushed.ts` say the frontend carries a byte-identical copy of each.
- **Module metadata**
  - `module-manifest.ts` reads each module's tier and allowed `dependsOn` siblings from `src/modules/<name>/module.yaml`.
  - `module-registry.ts` generates the text of `src/modules.ts` from the folders under `src/modules/`, so adding or removing a module needs no other edit.
  - `spec-headers.ts` defines and checks the `// requires-module:` header on cross-module e2e specs.
- **Design and CSS**
  - `design-policy.ts` is pure data: the tunable settings for the design lint rules. ESLint config, the `local/*` rules, the CSS audit and the design specs all read it.
  - `css-sources.ts` gathers all app CSS, keeping each piece's source line.
  - `tailwind-build.ts` turns candidate class names into the CSS Tailwind generates for them, without Vite.
- **Demo backend (`demo/`)**
  - `run-backend.ts` (`npm run backend:demo`) boots the paired backend's demo profile on the e2e port.
  - `scratch-directory.ts` gives spawned demo backends a disk-backed `TMPDIR` and reclaims leaked directories. This avoids `mongodb-memory-server` data filling `/tmp`.
- **Test tooling (`testing/`)**
  - `report-results.ts` (`npm run test:report`) reads a Jest or Vitest JSON report and prints results per module, plus where the time went.
  - `github-artifacts.ts` is pure logic for picking the newest unexpired artifact from a `main` run.
  - `pull-artifact.ts` does the GitHub work: it downloads that artifact with `gh` and copies files into the repo. The mutation and Lighthouse `pull-*` scripts share it.
- **Shared helpers**
  - `cli.ts` wraps `parseArgs` in lenient mode, so flags that npm adds are ignored.
  - `git-base.ts` gives nested `git` calls a sanitized environment, so inherited `GIT_*` variables (for example inside a hook) don't affect them.
  - `fail-script.ts` is a dependency-free top-level failure handler.

## How it connects

- `design-policy.ts` imports the theme colour maps from `src/ui/vuetify/theme`. It is meant to be loadable without a browser.
- The module manifest and registry files work on the per-module metadata under `src/modules/`. `run-backend.ts` and `fail-script.ts` refer to the paired backend, and the backend keeps its own metadata file with the same two module fields. `report-results.ts` is a fork of the backend's script and is not kept in sync with it.
- Sibling folders such as `scripts/audit/`, `contracts/`, `docs/`, `e2e/`, `eslint/`, `lighthouse/`, `mutation/` and `pairing/` sit beside these files. They use the shared helpers and policy files here. The `pull-*` scripts for mutation and Lighthouse use `testing/pull-artifact.ts`. The docs generator uses `fail-script.ts` so it avoids loading the backend's logger, config and Mongoose.
- The CI scripts and the workflows they validate live in the repository root's `.github` folder.

## Where to start

- `module-manifest.ts`: it explains the per-module tier and `dependsOn` metadata that much of the repo's tooling relies on.
- `cli.ts`: it shows the argument-parsing convention, so you can read or write any other script in the folder.

## Connected modules
```mermaid
flowchart LR
    m_scripts["scripts/"]
    m_scripts_audit["scripts/audit/<br/>40 files"]
    m_scripts_contracts["scripts/contracts/<br/>15 files"]
    m_scripts_docs["scripts/docs/<br/>4 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_eslint["scripts/eslint/<br/>16 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_scripts_pairing["scripts/pairing/<br/>4 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_src_ui_vuetify["src/ui/vuetify/<br/>5 files"]
    m_scripts --- m_scripts_audit
    m_scripts --- m_scripts_contracts
    m_scripts --- m_scripts_docs
    m_scripts --- m_scripts_e2e
    m_scripts --- m_scripts_eslint
    m_scripts --- m_scripts_lighthouse
    m_scripts --- m_scripts_mutation
    m_scripts --- m_scripts_pairing
    m_scripts --- m_src_kernel
    m_scripts --- m_src_ui_vuetify
    style m_scripts stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_scripts_contracts|scripts/contracts/]] · [[target-repo_scripts_docs|scripts/docs/]] · [[target-repo_scripts_e2e|scripts/e2e/]] · [[target-repo_scripts_eslint|scripts/eslint/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_scripts_mutation|scripts/mutation/]] · [[target-repo_scripts_pairing|scripts/pairing/]] · [[target-repo_src_kernel|src/kernel/]] · [[target-repo_src_ui_vuetify|src/ui/vuetify/]]

## Files
- `scripts/ci/check-workflows.mts` — A CI check script (run via `npm run check:workflows`) that parses every GitHub workflow and composite action in the repo's `.github` folder with GitHub's own `@actions/workflow-parser`. It catches YAML that is valid but not a valid workflow, such as an expression using a context that isn't available or a misspelt key. Without it, these errors would only show up on GitHub after the push.
- `scripts/ci/known-until.ts` — A CI script (`npm run check:expiry`) that reads dates the repo has written down for revisiting, such as ignored security findings or exceptions with a "review by" day. It warns 14 days ahead and fails once a date has passed. Renewing a date therefore has to be a deliberate commit. The header says the frontend carries a byte-identical copy of this file.
- `scripts/ci/unpushed.ts` — A warn-only check (`npm run check:unpushed`) that flags commits that have waited more than a day for a push to `origin`. The age is measured from the oldest commit that no `origin` branch has. It never fails the run. It is skipped under CI and when there is no `origin` remote. A comment in the file says the frontend carries a byte-identical copy.
- `scripts/cli.ts` — Shared command-line argument helpers for scripts. It wraps `node:util`'s `parseArgs` so scripts read `--flag value` and `--flag=value` consistently, instead of each hand-rolling `indexOf`/`startsWith` parsing. Parsing is deliberately lenient (`strict: false`): unknown flags and positionals are ignored, which matters because `npm run x -- --flag` passes along flags npm itself adds.
- `scripts/css-sources.ts` — Collects all of the app's CSS in one place for the stylesheet specs and the CSS audit. It reads three places: `src/styles/main.css`, every SFC `<style>` block under `src/` (test folders excluded), and the splash `<style>` block in `index.html`. Each piece keeps the file line its CSS starts on, so a PostCSS node line maps back to a line in the real file.
- `scripts/demo/run-backend.ts` — A thin CLI wrapper (`npm run backend:demo`) that boots the paired backend's demo profile from this repo, so `start-server-and-test` (or a human) has one command with the backend path already resolved. It pins the backend to the e2e port and, when no demo command is configured, idles instead of exiting so the readiness wait still works.
- `scripts/demo/scratch-directory.ts` — Provides a disk-backed per-run scratch directory to use as `TMPDIR` for the demo backends this repo spawns. `mongodb-memory-server` writes its data under `os.tmpdir()` (a small RAM-backed tmpfs) and only cleans up on a graceful `stop()`. Killed backends leave ~200 MB behind each time, eventually filling `/tmp` and making the next backend fail on boot with an obscure mongod `fassert`. This file moves that data to a directory under the user's home cache and reclaims leaked directories.
- `scripts/design-policy.ts` — Single source of truth for the design lint rules' tunable settings. It is pure data: it imports only the theme's colour maps from `src/ui/vuetify/theme`, so ESLint config, the `local/*` design rules, the CSS audit and the design specs can all load it without a browser. It is a sibling of `module-manifest.ts`, and per its header, `docs/understand/design-system.md` explains what each knob means and how to change one.
- `scripts/fail-script.ts` — A last-resort handler for a script's top-level promise. It logs that the script failed and sets a non-zero exit code. It lives in its own file and has no imports. That lets a docs generator use it without loading the logger, the config or Mongoose, which `<paired-backend>/scripts/run-script.ts` does load.
- `scripts/git-base.ts` — Shared helper for scripts that spawn a nested `git`. It supplies a sanitized environment so the nested `git` isn't redirected or reconfigured by `GIT_*` variables inherited from the outer process (for example, when running inside a git hook).
- `scripts/module-manifest.ts` — Reads each frontend module's tier and allowed sibling dependencies from a per-module YAML metadata file (`src/modules/<name>/module.yaml`) and exposes them as typed data. Metadata lives beside each module, so deleting a module folder deletes its entry and nothing goes stale. The tier comes from a single `tier:<name>` tag in `tags`. The allowed dependencies come from `dependsOn`. The paired backend keeps the same two fields in its own metadata file.
- `scripts/module-registry.ts` — Generates the text of `src/modules.ts`, the registry of enabled domain modules, from the folders under `src/modules/` rather than from a hand-maintained list. Adding a module is adding a folder, and removing one is deleting it, so nothing else needs to name the module.
- `scripts/spec-headers.ts` — Defines the `// requires-module: a, b` header that cross-module e2e specs carry, and the check that keeps those headers accurate. The header records which modules' data a spec borrows, which imports can't show. It also gives a starting point for removing a module (`git grep "requires-module:.*\bnotes\b"`).
- `scripts/tailwind-build.ts` — Builds Tailwind classes from `src/styles/main.css` the way Vite would, but without Vite. It compiles the entry stylesheet once with Tailwind v4's public `compile()` API, then turns any list of candidate class names into the CSS Tailwind generates for them. Candidates Tailwind doesn't recognize produce no output.
- `scripts/testing/github-artifacts.ts` — Decides which uploaded GitHub Actions artifact a `pull-*` script should download: the newest, unexpired artifact of a given name that came from a run on `main`. It is shared by the mutation report and the Lighthouse baseline. The module is pure. It does no GitHub calls and no file writes, and `pull-artifact.ts` does both.
- `scripts/testing/pull-artifact.ts` — Downloads the newest artifact uploaded by a scheduled GitHub Actions run and copies chosen files from it into the local repo. Scheduled runs have no write access, so they upload their results as artifacts instead of committing them. This file is the GitHub half of the `pull-*` scripts. It requires the GitHub CLI (`gh`) to be logged in.
- `scripts/testing/report-results.ts` — A CLI script (`npm run test:report`) that reads a test runner's JSON report (Jest `--json` or Vitest `json` reporter, which share the same shape) and prints what a raw log doesn't show: which module each test and failure belongs to, and where the time went. It is a fork of the backend's `scripts/testing/report-results.ts`. It is not kept in sync with the original. JSON was chosen over JUnit because it needs no extra dependency and carries per-assertion durations and full failure messages.

---
[[target-repo_INDEX|← target-repo index]]
