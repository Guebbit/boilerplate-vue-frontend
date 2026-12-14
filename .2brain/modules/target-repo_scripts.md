---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/
files: 14
updated: 2026-12-14T09:34:59.742037+00:00
---

# scripts/

## Purpose

`scripts/` holds the repository's Node/`tsx` tooling: small shared helpers for scripts, the generators and checks that keep modules, CSS and design rules consistent, demo-backend launchers, and test-reporting and artifact-pulling utilities. Its subfolders (audit, contracts, docs, e2e, eslint, lighthouse, mutation, pairing) hold more specialised scripts. The files here are the cross-cutting pieces they share.

## Key parts

- **Script plumbing**
  - `cli.ts` parses `--flag value` and `--flag=value` leniently with `parseArgs`, ignoring unknown flags and positionals.
  - `fail-script.ts` is an import-free handler for a script's top-level promise. It logs the failure and sets a non-zero exit code.
  - `git-base.ts` gives a sanitized environment so a nested `git` isn't affected by inherited `GIT_*` variables.
- **Module system**
  - `module-manifest.ts` loads each module's tier and allowed sibling dependencies from `src/modules/<name>/module.yaml`. It also checks the dependency graph for cycles.
  - `module-registry.ts` generates the text of `src/modules.ts` from the folders under `src/modules/`.
  - `spec-headers.ts` defines and validates the `// requires-module:` header on cross-module e2e specs.
- **Styling and design**
  - `design-policy.ts` is the single source of truth for the design lint rules' tunable settings. It is pure data and imports only the theme colour maps.
  - `css-sources.ts` gathers all CSS (`src/styles/main.css`, SFC `<style>` blocks, the splash style in `index.html`) as `CssSource` records with line offsets.
  - `tailwind-build.ts` compiles `main.css` with Tailwind v4's `compile()` API and turns candidate class names into CSS, without Vite.
- **Demo backend** (`demo/`)
  - `run-backend.ts` (`npm run backend:demo`) boots the paired backend's demo profile on the e2e port.
  - `scratch-directory.ts` provides a disk-backed `TMPDIR` for demo backends and reclaims leaked directories.
- **Testing utilities** (`testing/`)
  - `report-results.ts` (`npm run test:report`) summarises a test runner's JSON report per module.
  - `github-artifacts.ts` holds the pure logic for choosing the newest unexpired artifact from a `main` run.
  - `pull-artifact.ts` downloads that artifact through the `gh` CLI and copies files into the repo.

## How it connects

- `design-policy.ts` imports the theme's colour maps from `src/ui/vuetify/theme`. ESLint config, the `local/*` design rules, the CSS audit and the design specs read it, which ties it to `scripts/eslint/` and `scripts/audit/`.
- `css-sources.ts` feeds the stylesheet specs and the CSS audit. `module-manifest.ts` and `module-registry.ts` read from `src/modules/` and generate `src/modules.ts` at the repo root.
- `fail-script.ts` stays import-free so the docs generator (`scripts/docs/`) can use it without loading the paired backend's `scripts/run-script.ts` and its logger, config and Mongoose.
- `demo/run-backend.ts` launches the paired backend (see `scripts/pairing/`) for e2e runs, and `scratch-directory.ts` serves the demo backends this repo spawns.
- `testing/pull-artifact.ts` and `github-artifacts.ts` are shared by the mutation report and the Lighthouse baseline (`scripts/mutation/`, `scripts/lighthouse/`).
- `spec-headers.ts` checks e2e specs, so it relates to `scripts/e2e/`.
- The dependency graph also lists `scripts/contracts/`, but the evidence here shows no specific link.

## Where to start

- `scripts/module-manifest.ts`: it shows how module metadata is loaded, and the module registry and spec-header checks build on it. See also `docs/understand/modules-adding-and-deleting.md`.
- `scripts/design-policy.ts`: the one place to see or change the design lint settings. Its header points to `docs/understand/design-system.md`.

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
- `scripts/cli.ts` — Small shared helper for reading a script's command line (`--flag value` and `--flag=value`) via `node:util`'s `parseArgs`, so individual scripts don't hand-roll `indexOf`/`startsWith` parsing. It is deliberately lenient (`strict: false`): unknown flags and positionals are ignored, which matches how `npm run x -- --flag` passes through extra flags that npm adds itself.
- `scripts/css-sources.ts` — Collects all of the app's CSS into one list of `CssSource` records for the stylesheet specs and the CSS audit. CSS lives in three places: `src/styles/main.css`, every SFC `<style>` block under `src/` (test folders excluded), and the splash `<style>` in `index.html`. Each source records the file line its CSS starts on, so a PostCSS node line maps back to a line in the real file.
- `scripts/demo/run-backend.ts` — A thin CLI wrapper (`npm run backend:demo`) that boots the paired backend's demo profile from this repo, so `start-server-and-test` (or a human) has one command with the backend path already resolved. It pins the backend to the e2e port and, when no demo command is configured, idles instead of exiting so the readiness wait still works.
- `scripts/demo/scratch-directory.ts` — Provides a disk-backed per-run scratch directory to use as `TMPDIR` for the demo backends this repo spawns. `mongodb-memory-server` writes its data under `os.tmpdir()` (a small RAM-backed tmpfs) and only cleans up on a graceful `stop()`. Killed backends leave ~200 MB behind each time, eventually filling `/tmp` and making the next backend fail on boot with an obscure mongod `fassert`. This file moves that data to a directory under the user's home cache and reclaims leaked directories.
- `scripts/design-policy.ts` — Single source of truth for the design lint rules' tunable settings. It is pure data: it imports only the theme's colour maps from `src/ui/vuetify/theme`, so ESLint config, the `local/*` design rules, the CSS audit and the design specs can all load it without a browser. It is a sibling of `module-manifest.ts`, and per its header, `docs/understand/design-system.md` explains what each knob means and how to change one.
- `scripts/fail-script.ts` — A last-resort handler for a script's top-level promise. It logs that the script failed and sets a non-zero exit code. It is deliberately a separate file with no imports, so a docs generator can use it without loading the logger, the config or Mongoose, which the paired backend's `scripts/run-script.ts` pulls in.
- `scripts/git-base.ts` — Shared helper for scripts that spawn a nested `git`. It provides a sanitized copy of the environment so the nested `git` isn't affected by `GIT_*` variables inherited from an outer git process, such as a hook.
- `scripts/module-manifest.ts` — Loads each frontend module's tier and allowed sibling dependencies from its `module.yaml` file in `src/modules/<name>/`, so the metadata lives with the module and disappears when the folder is deleted. It exports both a loader (testable against scratch trees) and a pre-loaded manifest for this checkout, plus a cycle check for the dependency graph.
- `scripts/module-registry.ts` — Generates the text of `src/modules.ts`, the registry of enabled domain modules, from the folders under `src/modules/` rather than from a hand-maintained list. Adding a module is adding a folder, and removing one is deleting it, so nothing else needs to name the module.
- `scripts/spec-headers.ts` — Defines the `// requires-module: a, b` header that cross-module e2e specs carry, and the check that keeps those headers truthful. The header records a fact imports cannot show: which modules' data a spec borrows. It makes removing a module greppable (`git grep "requires-module:.*\bnotes\b"`). See `docs/understand/modules-adding-and-deleting.md`.
- `scripts/tailwind-build.ts` — Builds Tailwind classes from `src/styles/main.css` the way Vite would, but without Vite. It compiles the entry stylesheet once with Tailwind v4's public `compile()` API, then turns any list of candidate class names into the CSS Tailwind generates for them. Candidates Tailwind doesn't recognize produce no output.
- `scripts/testing/github-artifacts.ts` — Pure selection logic for deciding which uploaded GitHub Actions artifact a `pull-*` script should download: the newest, unexpired artifact of a given name, produced by a run on `main`. It is shared by the mutation report and the Lighthouse baseline. All GitHub calls and file writes live elsewhere (`pull-artifact.ts`).
- `scripts/testing/pull-artifact.ts` — Downloads the newest artifact a nightly workflow uploaded and copies selected files out of it into the repo. It is the GitHub half of the `pull-*` scripts: nightlies have no write access, so they upload their measurements as artifacts rather than committing them. It requires the GitHub CLI (`gh`), logged in via `gh auth login`.
- `scripts/testing/report-results.ts` — A `tsx` script (`npm run test:report`) that reads a test runner's JSON report and prints a per-module summary: test counts, failures and suite time, plus the slowest suites and tests and a list of failures named by module. It exists because raw logs and layer-shaped scripts (`test:unit`, `test:contract`, CI jobs) can't say which module owns a red build or what a module's tests cost.

---
[[target-repo_INDEX|← target-repo index]]
