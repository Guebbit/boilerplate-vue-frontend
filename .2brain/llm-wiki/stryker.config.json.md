---
source: stryker.config.json
generated_at: 2026-12-14T08:37:38.322855+00:00
model: claude-code:claude-sonnet-5-5
---

# stryker.config.json

## Purpose
Configuration for Stryker mutation testing. It runs mutation tests through Vitest against selected parts of `src/`, writes reports, and enforces a minimum mutation score.

## Key elements
- **`testRunner` / `vitest.configFile`**: uses Vitest with a dedicated config, `vitest.config.mutation.ts`.
- **`packageManager`**: `npm`.
- **`reporters`**: `html`, `clear-text`, `progress` and `json`. The HTML report is configured to be written to `reports/mutation/index.html` and the JSON report to `reports/mutation/mutation.json` (generated output paths).
- **`coverageAnalysis`**: `perTest`, so each mutant runs only the tests that cover it.
- **`incremental`**: `true`, so results from earlier runs are reused.
- **`mutate`**: includes `src/i18n`, `src/infrastructure`, `src/app`, `src/kernel`, `src/ui/dialog.ts` and `src/modules/*/**`. It excludes each module's `index.ts` and its `tests/` folder.
- **`ignorePatterns`**: excludes the `reports`, `dist`, `dist-e2e`, `docs/.vitepress` and `.stryker-tmp*` directories, and `.claude`.
- **`thresholds`**: high 80, low 60, break 60. The run fails if the score drops below 60.
- **`timeoutMS`**: 20000.
- **`dryRunTimeoutMinutes`**: 20.
- **`concurrency`**: 6.
- **`$schema`**: points to the Stryker schema in `node_modules` for editor validation.

## Relationships
No graph neighbors. The config only refers by path to other files and directories (the Vitest mutation config, the `src/` directories listed above and the report output location).

## Notes
- Only `src/ui/dialog.ts` is mutated from `src/ui`. Other UI files are not in `mutate`.
- The incremental mode and the per-test coverage analysis both exist to reduce run time. Both depend on the Vitest runner setup in the referenced Vitest mutation config.
