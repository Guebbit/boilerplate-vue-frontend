---
source: stryker.config.json
generated_at: 2026-12-15T05:23:43.631181+00:00
model: claude-code:claude-sonnet-5-5
---

# stryker.config.json

## Purpose
Configuration for Stryker mutation testing. It runs Vitest as the test runner against selected source directories, produces mutation reports, and fails the run if the mutation score drops below a threshold.

## Key elements
- **`$schema`**: points to the Stryker JSON schema in `node_modules` for editor validation.
- **`packageManager` / `testRunner`**: `npm` and `vitest`. Vitest uses a dedicated mutation-specific config file set under the `vitest` key.
- **`reporters`**: `html`, `clear-text`, `progress` and `json`.
  - The HTML report is written under `reports/mutation/` as `index.html`.
  - The JSON report is written under `reports/mutation/` as `mutation.json`.
- **`coverageAnalysis: "perTest"`**: runs only the tests that cover each mutant.
- **`incremental: true`**: reuses results from earlier runs.
- **`mutate`**: files to mutate:
  - `src/i18n/**`, `src/infrastructure/**`, `src/app/**` and `src/kernel/**`.
  - `src/ui/dialog.ts`.
  - `src/modules/*/**/*.ts`, excluding each module's `index.ts` and `tests/**`.
- **`ignorePatterns`**: keeps these out of the sandbox copy: the `reports/`, `dist/`, `dist-e2e/`, `.stryker-tmp*/` and `.claude/` directories, plus the VitePress folder under `docs/`.
- **`thresholds`**: `high` 80, `low` 60, `break` 60. The run fails below 60.
- **Run limits**: `timeoutMS` 20000, `dryRunTimeoutMinutes` 20, `concurrency` 6.

## Relationships
- It has no dependency-graph neighbors; it is a standalone configuration file read by Stryker.
- The `mutate` globs name `src/` directories, so changes to those paths affect what gets mutated.
- The report output directory (`reports/`) is also listed in `ignorePatterns`.

## Notes
- Only `src/ui/dialog.ts` is mutated from the UI layer. The rest of `src/ui` is not included.
- Module `index.ts` files and module test folders are excluded from mutation.
- Because `incremental` is on, Stryker keeps state between runs (no file path is set here, so it uses Stryker's default).
