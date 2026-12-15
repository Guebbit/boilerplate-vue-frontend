---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/
files: 14
updated: 2026-12-15T05:44:28.165518+00:00
---

# scripts/

## Purpose

`scripts/` holds the repo's TypeScript tooling for the frontend: build-time and lint-time helpers, test-support scripts, and small CLIs run through `npm run`. Subfolders cover specific areas (audit, contracts, docs, e2e, eslint, lighthouse, mutation, pairing). The top level has the shared utilities those scripts and the lint and spec configs build on, plus the `demo/` and `testing/` groups.

## Key parts

- **Script plumbing**
  - `cli.ts` reads `--flag value` and `--flag=value` with `node:util`'s `parseArgs`. It runs with `strict: false`, so unknown flags and positionals are ignored.
  - `fail-script.ts` is the last-resort handler for a script's top-level promise. It logs the failure and sets a non-zero exit code. It has no imports, so a docs generator can use it without loading the logger, config, or Mongoose.
  - `git-base.ts` gives scripts that spawn a nested `git` a sanitized environment, so inherited `GIT_*` variables (for example from a hook) don't affect it.
- **Module system**
  - `module-manifest.ts` reads each module's tier and allowed sibling dependencies from `src/modules/<name>/module.yaml`.
  - `module-registry.ts` generates the text of `src/modules.ts` from the folders under `src/modules/`.
  - `spec-headers.ts` defines the `// requires-module:` header on cross-module e2e specs and checks that those headers are accurate.
- **Styling and design**
  - `design-policy.ts` is the single source of truth for the design lint rules' settings. It is pure data and imports only the theme colour maps.
  - `css-sources.ts` gathers all CSS into `CssSource` records: `src/styles/main.css`, every SFC `<style>` block, and the splash `<style>` in `index.html`.
  - `tailwind-build.ts` compiles `main.css` with Tailwind v4's `compile()` API, without Vite, and returns the CSS for a list of class names.
- **`demo/`**
  - `run-backend.ts` (`npm run backend:demo`) boots the paired backend's demo profile on the e2e port. If no demo command is configured, it idles so the readiness wait still works.
  - `scratch-directory.ts` provides a disk-backed per-run `TMPDIR` for the demo backends. It stops `mongodb-memory-server` data from filling `/tmp`, and it reclaims directories left behind by killed backends.
- **`testing/`**
  - `github-artifacts.ts` holds the pure logic for picking the newest unexpired artifact of a given name from a `main` run.
  - `pull-artifact.ts` downloads that artifact with the `gh` CLI and copies selected files into the repo. It is used by the `pull-*` scripts for the mutation report and the Lighthouse baseline.
  - `report-results.ts` (`npm run test:report`) reads a Vitest or Jest JSON report. It prints a per-module summary, the slowest suites and tests, and failures labelled by module.

## How it connects

- The subfolders `audit/`, `contracts/`, `docs/`, `e2e/`, `eslint/`, `lighthouse/`, `mutation/` and `pairing/` sit alongside these files and share them. Examples are `design-policy.ts` and `css-sources.ts` for the CSS audit and design specs, `spec-headers.ts` for e2e specs, and `fail-script.ts` for the docs generator.
- `eslint/` and the ESLint config load `design-policy.ts`. It is kept free of browser dependencies so they can.
- `design-policy.ts` imports the theme colour maps from `src/ui/vuetify/theme`.
- The module scripts read and write under `src/`: they read `src/modules/*/module.yaml`, and `module-registry.ts` generates `src/modules.ts`.
- `demo/` and `module-manifest.ts` work with the paired backend. The backend is spawned for demos and keeps its own metadata file with the same two fields. `fail-script.ts` exists as an import-free alternative to the backend's `scripts/run-script.ts`.
- `testing/pull-artifact.ts` pulls the nightly mutation and Lighthouse results from GitHub Actions into the repo. It works with the `mutation/` and `lighthouse/` scripts.
- Root-level tooling (`package.json` scripts, ESLint config, `index.html`, `src/styles/main.css`) invokes or reads these files.

## Where to start

- `scripts/module-manifest.ts` is the best first read. It shows how modules are described and how tiers and dependencies are enforced, and the rest of the module tooling builds on it.
- `scripts/design-policy.ts` is the second. It is the one place the design lint rules' settings live, and its header points to `docs/understand/design-system.md`.

## Connected modules
```mermaid
flowchart LR
    m_scripts["scripts/"]
    m_scripts_audit["scripts/audit/<br/>40 files"]
    m_scripts_contracts["scripts/contracts/<br/>15 files"]
    m_scripts_docs["scripts/docs/<br/>4 files"]
    m_scripts_e2e["scripts/e2e/<br/>33 files"]
    m_scripts_eslint["scripts/eslint/<br/>16 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>5 files"]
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

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_scripts_contracts|scripts/contracts/]] · [[target-repo_scripts_docs|scripts/docs/]] · [[target-repo_scripts_e2e|scripts/e2e/]] · [[target-repo_scripts_eslint|scripts/eslint/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_scripts_mutation|scripts/mutation/]] · [[target-repo_scripts_pairing|scripts/pairing/]] · [[target-repo_src_ui_vuetify|src/ui/vuetify/]]

## Files
- `scripts/cli.ts` — Small helper module for reading a script's command line (`--flag value` and `--flag=value`) using `node:util`'s `parseArgs`, so individual scripts don't hand-roll `indexOf`/`startsWith` parsing. Parsing is deliberately lenient (`strict: false`): unknown flags and positionals are ignored, which matches how `npm run x -- --flag` already passes along extra flags.
- `scripts/css-sources.ts` — Collects all of the app's CSS into one list of `CssSource` records for the stylesheet specs and the CSS audit. CSS lives in three places: `src/styles/main.css`, every SFC `<style>` block under `src/` (test folders excluded), and the splash `<style>` in `index.html`. Each source records the file line its CSS starts on, so a PostCSS node line maps back to a line in the real file.
- `scripts/demo/run-backend.ts` — A thin CLI wrapper (`npm run backend:demo`) that boots the paired backend's demo profile from this repo, so `start-server-and-test` (or a human) has one command with the backend path already resolved. It pins the backend to the e2e port and, when no demo command is configured, idles instead of exiting so the readiness wait still works.
- `scripts/demo/scratch-directory.ts` — Provides a disk-backed per-run scratch directory to use as `TMPDIR` for the demo backends this repo spawns. `mongodb-memory-server` writes its data under `os.tmpdir()` (a small RAM-backed tmpfs) and only cleans up on a graceful `stop()`. Killed backends leave ~200 MB behind each time, eventually filling `/tmp` and making the next backend fail on boot with an obscure mongod `fassert`. This file moves that data to a directory under the user's home cache and reclaims leaked directories.
- `scripts/design-policy.ts` — Single source of truth for the design lint rules' tunable settings. It is pure data: it imports only the theme's colour maps from `src/ui/vuetify/theme`, so ESLint config, the `local/*` design rules, the CSS audit and the design specs can all load it without a browser. It is a sibling of `module-manifest.ts`, and per its header, `docs/understand/design-system.md` explains what each knob means and how to change one.
- `scripts/fail-script.ts` — Last-resort handler for a script's top-level promise: it logs that the script failed and sets a non-zero exit code. It lives in its own import-free file so a docs generator can use it without loading the logger, config, or Mongoose that the paired backend's `scripts/run-script.ts` pulls in.
- `scripts/git-base.ts` — Shared helper for scripts that spawn a nested `git`. It provides a sanitized copy of the environment so the nested `git` isn't affected by `GIT_*` variables inherited from an outer git process, such as a hook.
- `scripts/module-manifest.ts` — Reads each frontend module's tier and allowed sibling dependencies from a per-module YAML metadata file (`src/modules/<name>/module.yaml`) and exposes them as typed data. Metadata lives beside each module, so deleting a module folder deletes its entry and nothing goes stale. The tier comes from a single `tier:<name>` tag in `tags`. The allowed dependencies come from `dependsOn`. The paired backend keeps the same two fields in its own metadata file.
- `scripts/module-registry.ts` — Generates the text of `src/modules.ts`, the registry of enabled domain modules, from the folders under `src/modules/` rather than from a hand-maintained list. Adding a module is adding a folder, and removing one is deleting it, so nothing else needs to name the module.
- `scripts/spec-headers.ts` — Defines the `// requires-module: a, b` header that cross-module e2e specs carry, and the check that keeps those headers truthful. The header records a fact imports cannot show: which modules' data a spec borrows. It makes removing a module greppable (`git grep "requires-module:.*\bnotes\b"`). See `docs/understand/modules-adding-and-deleting.md`.
- `scripts/tailwind-build.ts` — Builds Tailwind classes from `src/styles/main.css` the way Vite would, but without Vite. It compiles the entry stylesheet once with Tailwind v4's public `compile()` API, then turns any list of candidate class names into the CSS Tailwind generates for them. Candidates Tailwind doesn't recognize produce no output.
- `scripts/testing/github-artifacts.ts` — Pure selection logic for deciding which uploaded GitHub Actions artifact a `pull-*` script should download: the newest, unexpired artifact of a given name, produced by a run on `main`. It is shared by the mutation report and the Lighthouse baseline. All GitHub calls and file writes live elsewhere (`pull-artifact.ts`).
- `scripts/testing/pull-artifact.ts` — Downloads the newest artifact a nightly workflow uploaded and copies selected files out of it into the repo. It is the GitHub half of the `pull-*` scripts: nightlies have no write access, so they upload their measurements as artifacts rather than committing them. It requires the GitHub CLI (`gh`), logged in via `gh auth login`.
- `scripts/testing/report-results.ts` — A CLI script (`npm run test:report`) that reads a test runner's JSON report and prints a per-module summary, the slowest suites and tests, and failures labelled by module. It exists because raw logs and the layer-shaped scripts (`test:unit`, `test:contract`, CI jobs) don't show which module owns a failure or what a module's tests cost. It is a fork of the backend's `report-results.ts`. It works on both repos because Vitest's `json` reporter and Jest's `--json` emit the same shape.

---
[[target-repo_INDEX|← target-repo index]]
