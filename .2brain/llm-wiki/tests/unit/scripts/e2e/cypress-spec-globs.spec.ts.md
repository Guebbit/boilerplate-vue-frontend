---
source: tests/unit/scripts/e2e/cypress-spec-globs.spec.ts
source_sha256: d6c19aebd3b7241862b088ee6beceecf4c4193251ca0c63100f9071c3daef109
context_sha256: 3561010406dad10c38519cc26fed20ebbcac530bff7964816fcaf6aed034afe4
generated_at: 2026-12-14T12:33:09.956688+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/cypress-spec-globs.spec.ts

## Purpose
A Vitest guard that keeps every place describing "which Cypress specs exist" in agreement. Places that import `scripts/e2e/cypress-spec-globs.ts` are consistent by construction. `package.json` can't import anything, so its `--spec` arguments are checked here. The check resolves globs against the real filesystem and compares file sets, not strings. This catches a shallow glob that silently schedules fewer specs, or a spec outside `specPattern`, which Cypress can't run because it intersects `--spec` with `specPattern`.

## Key elements
- `REPO_ROOT`: repo root, computed four levels above this file.
- `resolve(globs)`: runs `globSync` from the repo root, normalizes separators to `/`, and sorts the result.
- `scripts()`: reads and parses the npm `scripts` from `package.json`.
- `specArgumentOf(scriptName)`: regex-extracts the `--spec` value from an npm script and splits it on commas. It handles the `${E2E_SPEC:-...}` wrapper by checking the default value. It fails if no `--spec` is found.
- `describe('every spelling of the spec set resolves to the same files')`:
  - `test:e2e:serial` and `test:e2e:live` resolve to the same files as `FUNCTIONAL_SPEC_GLOBS`.
  - `test:e2e:visual` and `test:e2e:visual:update` resolve to the same files as `VISUAL_SPEC_GLOBS`.
  - `test:e2e:antibot` resolves to the same files as `ANTIBOT_SPEC_GLOBS`.
  - The functional, visual and antibot suites partition `ALL_SPEC_GLOBS`, with no overlap and no gaps.
  - Every antibot spec file name ends with the antibot Cypress suffix, and no functional spec path contains `.antibot.`.
  - Sanity floors: functional has more than 20 specs and visual has more than 5, so an empty set can't pass.
- `codeLinesOf(file)`: reads a file as text and drops comment lines (`//`, `/*`, `*`).
- `describe('nothing spells the spec set by hand')`: for `cypress.config.ts`, `eslint.config.ts` and `scripts/e2e/run-shards.ts`, asserts no code line inlines a glob (a `*` reaching a Cypress spec suffix, or `{cy,spec}`). It also asserts the file mentions `SPEC_GLOBS`.

## Relationships
- Imports `ALL_SPEC_GLOBS`, `FUNCTIONAL_SPEC_GLOBS`, `VISUAL_SPEC_GLOBS` and `ANTIBOT_SPEC_GLOBS` from `scripts/e2e/cypress-spec-globs.ts`, the single source of truth under test.
- Reads `scripts/e2e/run-shards.ts` as text and requires it to use `SPEC_GLOBS` constants rather than inline globs.
- `scripts/e2e/totp.ts` and `src/modules/account/tests/password-change-sessions-refresh.spec.ts` are graph neighbors. The test doesn't reference either directly, and nothing here shows how they interact.

## Notes
- Config files are read as text, not imported. Importing them would pull their plugin graphs into jsdom, the same reason `mutate-scope.spec.ts` reads `vitest.config.ts` as text.
- Comment lines are excluded from the inline-glob check because those files discuss the paths in prose. Only globs in code count.
- The inline-glob regex needs a `*` to reach the Cypress spec suffix, so stripping that extension with `path.basename` doesn't trigger it.
- The `package.json` check depends on the regex in `specArgumentOf`. A script that spells `--spec` differently would fail the "no --spec argument" assertion.
