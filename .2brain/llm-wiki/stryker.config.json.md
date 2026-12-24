---
source: stryker.config.json
source_sha256: 538ad04f1d4bb6a2cde2d0945dc6cda3ad25c1a07e90ba5604a57f107f4a2c5a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:22:10.694150+00:00
model: claude-code:claude-sonnet-5-5
---

# stryker.config.json

## Purpose
Configuration for Stryker mutation testing. It sets which source files get mutated, which test runner (Vitest) checks the mutants, how results are reported, and the score thresholds that decide pass or fail.

## Key elements
- **`$schema`**: points to Stryker's JSON schema in `node_modules` for editor validation.
- **`packageManager` / `testRunner`**: uses `npm` and `vitest`. The Vitest run is pointed at a separate config file through `vitest.configFile`.
- **`reporters`**: `html`, `clear-text`, `progress` and `json`.
  - The HTML report is written to `htmlReporter.fileName`, under `reports/mutation/`.
  - The JSON report is written to `jsonReporter.fileName`, under `reports/mutation/`.
- **`coverageAnalysis: "perTest"`**: runs only the tests that cover each mutant.
- **`incremental: true`**: reuses earlier results between runs.
- **`mutate`**: the files to mutate:
  - `src/i18n/**`
  - `src/infrastructure/**`
  - `src/ui/dialog.ts`
  - `src/app/**`
  - `src/kernel/**`
  - `src/modules/*/**`
  - It excludes `src/modules/*/index.ts` and `src/modules/*/tests/**`.
- **`ignorePatterns`**: keeps these paths out of the sandbox copy: `reports/`, `dist/`, `dist-e2e/`, the VitePress directory under `docs/`, `.stryker-tmp*/` and `.claude/`.
- **`thresholds`**: `high` 80, `low` 60, `break` 60. A mutation score below 60 fails the run.
- **`timeoutMS: 20000`, `dryRunTimeoutMinutes: 20`, `concurrency: 6`**: timeout and parallelism settings.

## Relationships
- It has no dependency-graph neighbors. It is read by Stryker directly.
- The `mutate` globs cover the `src/` directories listed above.
- Reports go under `reports/mutation/`, which `ignorePatterns` also excludes.

## Notes
- Only `src/ui/dialog.ts` is mutated from `src/ui`. The rest of `src/ui` is not covered.
- Module `index.ts` files and module test folders are excluded from mutation.
- The 60 `break` threshold makes the run exit with an error when the mutation score drops below it.
