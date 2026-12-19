---
source: src/modules/locales/tests/use-dictionary-aggregation.spec.ts
generated_at: 2026-12-19T06:19:47.530784+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/use-dictionary-aggregation.spec.ts

## Purpose
Vitest unit spec for the `useDictionaryAggregation` composable. It fakes `useLocalesStore` directly instead of mocking a transport. The file's header explains why. `fetchBundledDictionary` goes through `import.meta.glob`, not `orvalMutator`, so faking the store's fetches is the one boundary that avoids mocking two unrelated loaders.

## Key elements
- **Fixtures**: `OWN_APP` (`'demo-fe'`), `BACKEND_APP` (`'demo-be'`), and the `capabilities` ref. The manifest has one dynamic language (`en`) and one static-only language. The `apps` ref holds a frontend app and a backend app. `entry(key, value)` builds a `LocaleEntry`.
- **Per-test answers**: `entriesAnswer`, `apiBaselineAnswer` and `appBaselineAnswer` are reassigned in each test. `fetchEntries` can be swapped to hold a read in flight.
- **Store mock**: `vi.mock('../store.ts')` returns a fake store with `ownApp`, `capabilities`, `apps`, `loading`, and mocked `fetchApps`, `fetchLanguages`, `fetchAllEntries`, `fetchApiDictionary` and `fetchBundledDictionary`.
- **Refresh mock**: `vi.mock('@/infrastructure/locale-overrides.ts')` replaces `refreshRunningLocale` with `refreshRunningLocaleMock`.
- **`beforeEach`**: installs a fresh Pinia and resets the answers.
- **Test cases**:
  - **Cell state**: `cellState` reads `entry`, `baseline` or `missing`.
  - **Baseline source**: the backend app uses the API baseline. A third-party app gets no baseline. `hasBaseline` is true only for the own app and the backend app.
  - **Keys**: `allKeys` is the union of entry, baseline and pending keys. `resetPendingKeys` clears only the pending ones.
  - **Counts**: `missingByTag` counts per writable language and skips static-only languages. `languages` lists only `en`.
  - **Writes**: `afterWrite` asks for `refreshRunningLocale`. `putEntry` adds a row or replaces one with the same id. `dropEntry` removes an entry.
  - **Stale reads**: a column read that starts before a write and resolves after it is ignored. The next `loadLanguage` is accepted.

## Relationships
- Exercises `src/modules/locales/composables/use-dictionary-aggregation.ts`, imported as `useDictionaryAggregation`.
- Replaces the locales store and the running-locale refresh with mocks. Neither is a listed graph neighbor.
- Imports `LocaleAppKind` from `@api` and the `LocaleEntry` type from `@types`.
- The override pipeline (bundle plus overrides, merged) is tested elsewhere. This spec only checks that a refresh is requested.
- Most of the other listed neighbors are repo-wide scripts, cross-cutting specs and test-support files. The file itself shows no direct interaction with them.

## Notes
- Tests return promise chains instead of using `async`/`await`.
- `Promise.withResolvers` drives the stale-read test.
- `allKeys` ordering is asserted with `toEqual` in the tests. In the "unions" and "putEntry" cases the expected order is alphabetical, which matches the fixture key names.
