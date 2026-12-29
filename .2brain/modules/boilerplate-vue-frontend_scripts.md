---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/
files: 9
updated: 2026-12-29T05:16:51.058021+00:00
---

# scripts/

## Purpose

`scripts/` holds the repository's shared TypeScript tooling: small helpers and generators used by build, lint, test and docs scripts. Its files centre on a few concerns: argument parsing, collecting CSS, design-lint settings, per-module metadata, and safe `git` and failure handling. Larger, task-specific script groups live in subfolders (`audit/`, `contracts/`, `docs/`, `e2e/`, `eslint/`, `mutation/`).

## Key parts

- **Script plumbing**
  - `cli.ts` wraps `node:util`'s `parseArgs` so `--flag value` and `--flag=value` parse the same way. Parsing is lenient (`strict: false`), so it ignores unknown flags and positionals, such as flags npm adds after `--`.
  - `fail-script.ts` is a last-resort handler for a script's top-level promise. It logs the failure and sets a non-zero exit code. It has no imports, so a docs generator can use it without loading the logger, config or Mongoose.
  - `git-base.ts` provides a sanitized environment for nested `git` calls, so inherited `GIT_*` variables (for example from a git hook) can't redirect or reconfigure them.
- **Frontend module metadata**
  - `module-manifest.ts` reads each module's tier (a single `tier:<name>` tag) and allowed sibling dependencies (`dependsOn`) from `src/modules/<name>/module.yaml` and exposes them as typed data.
  - `module-registry.ts` generates the text of `src/modules.ts` from the folders under `src/modules/`, so adding or removing a module needs no other edit.
  - `spec-headers.ts` defines the `// requires-module: a, b` header on cross-module e2e specs and the check that keeps those headers accurate.
- **Styling and design checks**
  - `design-policy.ts` is the single source of truth for the design lint rules' tunable settings. It is pure data, so ESLint config, the `local/*` rules, the CSS audit and the design specs can all load it without a browser.
  - `css-sources.ts` gathers all app CSS for the stylesheet specs and the CSS audit. It reads `src/styles/main.css`, every SFC `<style>` block under `src/` (test folders excluded) and the splash `<style>` block in `index.html`. Each piece keeps its starting file line, so a PostCSS node line maps back to the real file.
  - `tailwind-build.ts` compiles `src/styles/main.css` once with Tailwind v4's `compile()` API. It then turns candidate class names into the CSS Tailwind would generate, without Vite. Unrecognized candidates produce no output.

## How it connects

- `design-policy.ts` imports the theme's colour maps from `src/ui/vuetify/theme`. This is the only import from `src/` mentioned in the evidence.
- The design policy is meant to be loaded by the ESLint config and `local/*` design rules (`scripts/eslint/`), the CSS audit (`scripts/audit/`) and the design specs. `css-sources.ts` and `tailwind-build.ts` feed the CSS audit and stylesheet specs.
- `module-manifest.ts` and `module-registry.ts` read `src/modules/*`. `module-manifest.ts` is a sibling of `design-policy.ts`, and the paired backend keeps the same tier and `dependsOn` fields in its own metadata file.
- `fail-script.ts` is used by docs generators (`scripts/docs/`). It is kept separate from the backend's `scripts/run-script.ts`, which does load the logger, config and Mongoose.
- `spec-headers.ts` relates to the cross-module e2e specs (`scripts/e2e/`).
- The other subfolders (`contracts/`, `mutation/`) and the repository root are connected in the dependency graph. The provided material doesn't say which helpers they use.

## Where to start

- `design-policy.ts`: its header points to `docs/understand/design-system.md` and shows how a single data file drives several tools.
- `module-manifest.ts`: it shows how per-module metadata is read and typed. The module registry and the spec-header checks build on the same layout.

## Connected modules
```mermaid
flowchart LR
    m_scripts["scripts/"]
    m_scripts_audit["scripts/audit/<br/>37 files"]
    m_scripts_contracts["scripts/contracts/<br/>15 files"]
    m_scripts_docs["scripts/docs/<br/>4 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_eslint["scripts/eslint/<br/>16 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_src_ui_vuetify["src/ui/vuetify/<br/>5 files"]
    m_scripts --- m_scripts_audit
    m_scripts --- m_scripts_contracts
    m_scripts --- m_scripts_docs
    m_scripts --- m_scripts_e2e
    m_scripts --- m_scripts_eslint
    m_scripts --- m_scripts_mutation
    m_scripts --- m_src_ui_vuetify
    style m_scripts stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] · [[boilerplate-vue-frontend_scripts_contracts|scripts/contracts/]] · [[boilerplate-vue-frontend_scripts_docs|scripts/docs/]] · [[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]] · [[boilerplate-vue-frontend_scripts_eslint|scripts/eslint/]] · [[boilerplate-vue-frontend_scripts_mutation|scripts/mutation/]] · [[boilerplate-vue-frontend_src_ui_vuetify|src/ui/vuetify/]]

## Files
- `scripts/cli.ts` — Shared command-line argument helpers for scripts. It wraps `node:util`'s `parseArgs` so scripts read `--flag value` and `--flag=value` consistently, instead of each hand-rolling `indexOf`/`startsWith` parsing. Parsing is deliberately lenient (`strict: false`): unknown flags and positionals are ignored, which matters because `npm run x -- --flag` passes along flags npm itself adds.
- `scripts/css-sources.ts` — Collects all of the app's CSS in one place for the stylesheet specs and the CSS audit. It reads three places: `src/styles/main.css`, every SFC `<style>` block under `src/` (test folders excluded), and the splash `<style>` block in `index.html`. Each piece keeps the file line its CSS starts on, so a PostCSS node line maps back to a line in the real file.
- `scripts/design-policy.ts` — Single source of truth for the design lint rules' tunable settings. It is pure data: it imports only the theme's colour maps from `src/ui/vuetify/theme`, so ESLint config, the `local/*` design rules, the CSS audit and the design specs can all load it without a browser. It is a sibling of `module-manifest.ts`, and per its header, `docs/understand/design-system.md` explains what each knob means and how to change one.
- `scripts/fail-script.ts` — A last-resort handler for a script's top-level promise. It logs that the script failed and sets a non-zero exit code. It lives in its own file and has no imports. That lets a docs generator use it without loading the logger, the config or Mongoose, which `<paired-backend>/scripts/run-script.ts` does load.
- `scripts/git-base.ts` — Shared helper for scripts that spawn a nested `git`. It provides a sanitized environment so the nested `git` isn't redirected, re-identified, or reconfigured by `GIT_*` variables inherited from an outer process (for example, a git hook).
- `scripts/module-manifest.ts` — Reads each frontend module's tier and allowed sibling dependencies from a per-module YAML metadata file (`src/modules/<name>/module.yaml`) and exposes them as typed data. Metadata lives beside each module, so deleting a module folder deletes its entry and nothing goes stale. The tier comes from a single `tier:<name>` tag in `tags`. The allowed dependencies come from `dependsOn`. The paired backend keeps the same two fields in its own metadata file.
- `scripts/module-registry.ts` — Generates the text of `src/modules.ts`, the registry of enabled domain modules, from the folders under `src/modules/` rather than from a hand-maintained list. Adding a module is adding a folder, and removing one is deleting it, so nothing else needs to name the module.
- `scripts/spec-headers.ts` — Defines the `// requires-module: a, b` header that cross-module e2e specs carry, and the check that keeps those headers accurate. The header records which modules' data a spec borrows, which imports can't show. It also gives a starting point for removing a module (`git grep "requires-module:.*\bnotes\b"`).
- `scripts/tailwind-build.ts` — Builds Tailwind classes from `src/styles/main.css` the way Vite would, but without Vite. It compiles the entry stylesheet once with Tailwind v4's public `compile()` API, then turns any list of candidate class names into the CSS Tailwind generates for them. Candidates Tailwind doesn't recognize produce no output.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
