---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/
files: 14
updated: 2026-12-24T23:36:13.062359+00:00
---

# scripts/

## Purpose

`scripts/` holds the repo's developer tooling: small TypeScript scripts and shared helpers for CSS and design checks, module metadata and registry generation, demo-backend startup, and test and CI reporting. Most files are libraries that the sub-folders (`audit/`, `docs/`, `e2e/`, `eslint/` and others) and the root config import. A few are CLIs run through `npm run`.

## Key parts

- **Script plumbing**
  - `cli.ts` wraps `node:util` `parseArgs` in lenient mode (`strict: false`), so scripts parse `--flag value` and `--flag=value` the same way and ignore flags npm adds.
  - `fail-script.ts` is a last-resort handler for a script's top-level promise. It logs the failure and sets a non-zero exit code. It has no imports, so a docs generator can use it without loading the logger, config or Mongoose.
  - `git-base.ts` gives nested `git` calls a sanitized environment, so inherited `GIT_*` variables (for example from a git hook) don't change their behavior.
- **Module system**
  - `module-manifest.ts` reads each module's tier and allowed sibling dependencies from `src/modules/<name>/module.yaml`.
  - `module-registry.ts` generates the text of `src/modules.ts` from the folders under `src/modules/`.
  - `spec-headers.ts` defines the `// requires-module:` header for cross-module e2e specs and checks that those headers are accurate.
- **CSS and design**
  - `design-policy.ts` is the single source of truth for the design lint rules' settings. It is pure data and imports only the theme colour maps.
  - `css-sources.ts` collects `src/styles/main.css`, SFC `<style>` blocks and the splash style in `index.html`. It keeps line numbers so PostCSS nodes map back to real files.
  - `tailwind-build.ts` compiles `main.css` with Tailwind v4's `compile()` API, without Vite. It turns candidate class names into the CSS Tailwind generates for them.
- **Demo backend** (`demo/`)
  - `run-backend.ts` (`npm run backend:demo`) boots the paired backend's demo profile on the e2e port. If no demo command is configured, it idles instead of exiting.
  - `scratch-directory.ts` provides a disk-backed `TMPDIR` for demo backends, so `mongodb-memory-server` data doesn't fill `/tmp`. It also reclaims leaked directories.
- **Testing and CI** (`testing/`)
  - `report-results.ts` (`npm run test:report`) reads a Jest or Vitest JSON report and prints a per-module summary of timing and failures.
  - `pull-artifact.ts` downloads the newest scheduled-run artifact through the `gh` CLI and copies chosen files into the repo.
  - `github-artifacts.ts` is the pure selection logic for `pull-artifact.ts`. It picks the newest unexpired artifact of a given name from a run on `main`.

## How it connects

- `design-policy.ts` imports the theme colour maps from `src/ui/vuetify/theme`. Per its header, ESLint config, the `local/*` design rules (`scripts/eslint/`), the CSS audit (`scripts/audit/`) and the design specs all read it.
- `css-sources.ts` supports the stylesheet specs and the CSS audit. The module's own docs call out the audit, but this page doesn't verify which other sub-folders use `module-manifest.ts` or `module-registry.ts`.
- `module-registry.ts` generates the root-level `src/modules.ts`. `module-manifest.ts` and `spec-headers.ts` work from `src/modules/` and the e2e specs, so they tie in with `scripts/e2e/`.
- `fail-script.ts` is kept free of imports so docs generators (`scripts/docs/`) can use it. The same file notes that the paired backend's `scripts/run-script.ts` does load the logger, config and Mongoose.
- `demo/run-backend.ts` and `module-manifest.ts` rely on the paired backend, which `scripts/pairing/` resolves.
- `testing/github-artifacts.ts` and `pull-artifact.ts` are shared by the mutation report (`scripts/mutation/`) and the Lighthouse baseline (`scripts/lighthouse/`).

## Where to start

- `design-policy.ts` shows how the shared, pure-data configuration for lint and audit rules is laid out. Read it with `docs/understand/design-system.md`.
- `module-manifest.ts` and `module-registry.ts` show how modules are described and registered from the `src/modules/` folders.

## Connected modules
```mermaid
flowchart LR
    m_scripts["scripts/"]
    m_scripts_audit["scripts/audit/<br/>36 files"]
    m_scripts_contracts["scripts/contracts/<br/>15 files"]
    m_scripts_docs["scripts/docs/<br/>4 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_eslint["scripts/eslint/<br/>16 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_scripts_pairing["scripts/pairing/<br/>4 files"]
    m_src_ui_vuetify["src/ui/vuetify/<br/>5 files"]
    m_scripts --- m_scripts_audit
    m_scripts --- m_scripts_contracts
    m_scripts --- m_scripts_docs
    m_scripts --- m_scripts_e2e
    m_scripts --- m_scripts_eslint
    m_scripts --- m_scripts_lighthouse
    m_scripts --- m_scripts_mutation
    m_scripts --- m_scripts_pairing
    m_scripts --- m_src_ui_vuetify
    style m_scripts stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] · [[boilerplate-vue-frontend_scripts_contracts|scripts/contracts/]] · [[boilerplate-vue-frontend_scripts_docs|scripts/docs/]] · [[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]] · [[boilerplate-vue-frontend_scripts_eslint|scripts/eslint/]] · [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_scripts_mutation|scripts/mutation/]] · [[boilerplate-vue-frontend_scripts_pairing|scripts/pairing/]] · [[boilerplate-vue-frontend_src_ui_vuetify|src/ui/vuetify/]]

## Files
- `scripts/cli.ts` — Shared command-line argument helpers for scripts. It wraps `node:util`'s `parseArgs` so scripts read `--flag value` and `--flag=value` consistently, instead of each hand-rolling `indexOf`/`startsWith` parsing. Parsing is deliberately lenient (`strict: false`): unknown flags and positionals are ignored, which matters because `npm run x -- --flag` passes along flags npm itself adds.
- `scripts/css-sources.ts` — Collects all of the app's CSS in one place for the stylesheet specs and the CSS audit. It reads three places: `src/styles/main.css`, every SFC `<style>` block under `src/` (test folders excluded), and the splash `<style>` block in `index.html`. Each piece keeps the file line its CSS starts on, so a PostCSS node line maps back to a line in the real file.
- `scripts/demo/run-backend.ts` — A thin CLI wrapper (`npm run backend:demo`) that boots the paired backend's demo profile from this repo, so `start-server-and-test` (or a human) has one command with the backend path already resolved. It pins the backend to the e2e port and, when no demo command is configured, idles instead of exiting so the readiness wait still works.
- `scripts/demo/scratch-directory.ts` — Provides a disk-backed per-run scratch directory to use as `TMPDIR` for the demo backends this repo spawns. `mongodb-memory-server` writes its data under `os.tmpdir()` (a small RAM-backed tmpfs) and only cleans up on a graceful `stop()`. Killed backends leave ~200 MB behind each time, eventually filling `/tmp` and making the next backend fail on boot with an obscure mongod `fassert`. This file moves that data to a directory under the user's home cache and reclaims leaked directories.
- `scripts/design-policy.ts` — Single source of truth for the design lint rules' tunable settings. It is pure data: it imports only the theme's colour maps from `src/ui/vuetify/theme`, so ESLint config, the `local/*` design rules, the CSS audit and the design specs can all load it without a browser. It is a sibling of `module-manifest.ts`, and per its header, `docs/understand/design-system.md` explains what each knob means and how to change one.
- `scripts/fail-script.ts` — A last-resort handler for a script's top-level promise. It logs that the script failed and sets a non-zero exit code. It lives in its own file and has no imports. That lets a docs generator use it without loading the logger, the config or Mongoose, which `<paired-backend>/scripts/run-script.ts` does load.
- `scripts/git-base.ts` — Shared helper for scripts that spawn a nested `git`. It provides a sanitized environment so the nested `git` isn't redirected, re-identified, or reconfigured by `GIT_*` variables inherited from an outer process (for example, a git hook).
- `scripts/module-manifest.ts` — Reads each frontend module's tier and allowed sibling dependencies from a per-module YAML metadata file (`src/modules/<name>/module.yaml`) and exposes them as typed data. Metadata lives beside each module, so deleting a module folder deletes its entry and nothing goes stale. The tier comes from a single `tier:<name>` tag in `tags`. The allowed dependencies come from `dependsOn`. The paired backend keeps the same two fields in its own metadata file.
- `scripts/module-registry.ts` — Generates the text of `src/modules.ts`, the registry of enabled domain modules, from the folders under `src/modules/` rather than from a hand-maintained list. Adding a module is adding a folder, and removing one is deleting it, so nothing else needs to name the module.
- `scripts/spec-headers.ts` — Defines the `// requires-module: a, b` header that cross-module e2e specs carry, and the check that keeps those headers accurate. The header records which modules' data a spec borrows, which imports can't show. It also gives a starting point for removing a module (`git grep "requires-module:.*\bnotes\b"`).
- `scripts/tailwind-build.ts` — Builds Tailwind classes from `src/styles/main.css` the way Vite would, but without Vite. It compiles the entry stylesheet once with Tailwind v4's public `compile()` API, then turns any list of candidate class names into the CSS Tailwind generates for them. Candidates Tailwind doesn't recognize produce no output.
- `scripts/testing/github-artifacts.ts` — Decides which uploaded GitHub Actions artifact a `pull-*` script should download: the newest, unexpired artifact of a given name that came from a run on `main`. It is shared by the mutation report and the Lighthouse baseline. The module is pure. It does no GitHub calls and no file writes, and `pull-artifact.ts` does both.
- `scripts/testing/pull-artifact.ts` — Downloads the newest artifact uploaded by a scheduled GitHub Actions run and copies chosen files from it into the local repo. Scheduled runs have no write access, so they upload their results as artifacts instead of committing them. This file is the GitHub half of the `pull-*` scripts. It requires the GitHub CLI (`gh`) to be logged in.
- `scripts/testing/report-results.ts` — A standalone `tsx` script (`npm run test:report`) that reads a test runner's JSON report and prints a per-module summary: which module each test belongs to, where the time went, and which tests failed. It reads JSON rather than JUnit because JSON needs no extra dependency and carries more detail. The Jest `--json` and Vitest `json` reporter shapes match, so one reader serves both.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
