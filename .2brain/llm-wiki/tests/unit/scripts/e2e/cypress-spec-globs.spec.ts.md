---
source: tests/unit/scripts/e2e/cypress-spec-globs.spec.ts
source_sha256: 65f5df9d2a236148eb63b88f117f1afaa5ca99f50fdba8af6f1e05d011267f8d
context_sha256: 4cdafe47661f699759743f4571d4c1de191f10c011a56f06d2b5b70cb1491eff
generated_at: 2026-12-14T09:17:12.371804+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/cypress-spec-globs.spec.ts

## Purpose
A Vitest guard ensuring every place that names the Cypress spec set agrees on which files exist. Because `package.json` can't import the shared constants, its `--spec` arguments are checked by resolving globs against the real filesystem and comparing file sets (not strings). This catches a shallow glob that silently schedules fewer specs, or specs outside `specPattern` that Cypress would never run.

## Key elements
- `resolve(globs)`: runs `globSync` from the repo root, normalizes separators to `/`, and returns a sorted file list.
- `scripts()`: reads and parses the npm `scripts` from `package.json`.
- `specArgumentOf(scriptName)`: extracts the `--spec` argument of an npm script, unwrapping the `${E2E_SPEC:-...}` default, and splits it on commas. It asserts that an argument exists.
- Describe block **"every spelling of the spec set resolves to the same files"**:
  - `test:e2e:serial` and `test:e2e:live` must resolve to `FUNCTIONAL_SPEC_GLOBS`.
  - `test:e2e:visual` and `test:e2e:visual:update` must resolve to `VISUAL_SPEC_GLOBS`.
  - `test:e2e:antibot` must resolve to `ANTIBOT_SPEC_GLOBS`.
  - The functional, visual and antibot suites must be disjoint and together equal `ALL_SPEC_GLOBS`.
  - Antibot files must all use the antibot spec naming suffix, and no functional file may contain `.antibot.`.
  - A sanity check that the functional and visual suites are non-empty.
- `codeLinesOf(file)`: reads a file as text and drops comment lines.
- Describe block **"nothing spells the spec set by hand"**: for the Cypress config, the ESLint config and `scripts/e2e/run-shards.ts`, asserts that no code line inlines a glob (a `*` reaching a Cypress spec extension, or `{cy,spec}`) and that the file mentions `SPEC_GLOBS`.

## Relationships
- `scripts/e2e/cypress-spec-globs.ts`: the source of truth. This test imports `ALL_SPEC_GLOBS`, `ANTIBOT_SPEC_GLOBS`, `FUNCTIONAL_SPEC_GLOBS` and `VISUAL_SPEC_GLOBS`.
- `scripts/e2e/run-shards.ts`: scanned as text to confirm it uses the `SPEC_GLOBS` constants rather than hand-written globs.
- `scripts/e2e/totp.ts`: no interaction is visible in this file.

## Notes
- The repo root is resolved four levels up from this file.
- Config files are read as text rather than imported, to avoid pulling their plugin graphs into jsdom. `mutate-scope.spec.ts` does the same with `vitest.config.ts`.
- The antibot suite may legitimately be empty in some tiers; the test only requires that any antibot file match the antibot naming suffix.
- The "is checking a real suite" test exists because an empty set would satisfy every other assertion.
