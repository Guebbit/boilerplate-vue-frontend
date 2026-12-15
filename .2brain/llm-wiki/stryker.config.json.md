---
source: stryker.config.json
source_sha256: 538ad04f1d4bb6a2cde2d0945dc6cda3ad25c1a07e90ba5604a57f107f4a2c5a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:35:19.374353+00:00
model: claude-code:claude-sonnet-5-5
---

# stryker.config.json

## Purpose
Configuration for Stryker mutation testing. It runs mutation tests through Vitest on selected source directories. It writes HTML and JSON reports and fails the run if the mutation score drops below a threshold.

## Key elements
- **`$schema`**: points to the Stryker core JSON schema in `node_modules` for editor validation.
- **`packageManager` / `testRunner`**: `npm` and `vitest`. The Vitest runner uses a separate mutation-specific Vitest config (`vitest.configFile`).
- **`reporters`**: `html`, `clear-text`, `progress`, `json`.
  - The HTML report is written under `reports/mutation/` (`htmlReporter.fileName`).
  - The JSON report is written under `reports/mutation/` (`jsonReporter.fileName`).
- **`coverageAnalysis: "perTest"`**: runs only the tests that cover each mutant.
- **`incremental: true`**: reuses results from earlier runs.
- **`mutate`**: globs of files to mutate.
  - Included: `src/i18n/**`, `src/infrastructure/**`, `src/ui/dialog.ts`, `src/app/**`, `src/kernel/**`, and `src/modules/*/**`.
  - Excluded: `src/modules/*/index.ts` and `src/modules/*/tests/**`.
- **`ignorePatterns`**: files kept out of the sandbox copy: `reports/**`, `dist/**`, `dist-e2e/**`, `docs/.vitepress/**`, `.stryker-tmp*/**`, `.claude/**`.
- **`thresholds`**: `high` 80, `low` 60, `break` 60. A score below 60 breaks the build.
- **`timeoutMS: 20000`, `dryRunTimeoutMinutes: 20`, `concurrency: 6`**: timeout and parallelism settings.

## Relationships
No graph neighbors. The file refers to a mutation-specific Vitest config and the `src/` tree by path, but these are not tracked as dependencies.

## Notes
- Within `src/ui`, only `dialog.ts` is mutated.
- The `break` threshold equals the `low` threshold (60), so any score the report would flag as low also fails the run.
- Mutation reports share the `reports/` folder, which is also in `ignorePatterns`.
