---
source: stryker.config.json
generated_at: 2026-12-19T04:33:26.572902+00:00
model: claude-code:claude-sonnet-5-5
---

# stryker.config.json

## Purpose
Configuration for Stryker mutation testing. It runs mutation tests with Vitest against selected source directories. It writes HTML and JSON reports and fails the run if the mutation score drops below a threshold.

## Key elements
- **`$schema`**: points to the Stryker core JSON schema in `node_modules` for editor validation.
- **`packageManager` / `testRunner`**: uses `npm` and `vitest`. Vitest loads its settings from `vitest.config.mutation.ts` (`vitest.configFile`).
- **`reporters`**: `html`, `clear-text`, `progress` and `json`.
  - The HTML report is written to the `reports/mutation` directory (`htmlReporter.fileName`).
  - The JSON report is written to the `reports/mutation` directory (`jsonReporter.fileName`).
- **`coverageAnalysis: "perTest"`**: runs only the tests that cover each mutant.
- **`incremental: true`**: reuses results from earlier runs.
- **`mutate`**: the files to mutate.
  - Included: `src/i18n/**`, `src/infrastructure/**`, `src/ui/dialog.ts`, `src/app/**`, `src/kernel/**` and `src/modules/*/**`, all `.ts` only.
  - Excluded: `src/modules/*/index.ts` and `src/modules/*/tests/**`.
- **`ignorePatterns`**: keeps these out of the sandbox copy: the `reports`, `dist`, `dist-e2e`, `docs/.vitepress`, `.stryker-tmp*` and `.claude` directories.
- **`thresholds`**: `high` 80, `low` 60, `break` 60. The run fails if the score is below 60.
- **Runtime limits**: `timeoutMS` 20000, `dryRunTimeoutMinutes` 20 and `concurrency` 6.

## Relationships
- Has no dependency-graph neighbors.
- References a Vitest config named `vitest.config.mutation.ts`, which is a separate config for mutation runs.

## Notes
- Only `src/ui/dialog.ts` is mutated under `src/ui`. Other UI files are not covered.
- Barrel files (`index.ts`) and module tests are excluded from mutation.
- The `break` threshold of 60 equals `low`, so a score in the "low" band fails the run.
- Because `incremental` is on, the results from earlier runs are cached. Stryker keeps this cache in an incremental file that is not named in this config.
