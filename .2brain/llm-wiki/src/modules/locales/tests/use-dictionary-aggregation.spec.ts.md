---
source: src/modules/locales/tests/use-dictionary-aggregation.spec.ts
source_sha256: 7350ba8d0ec5fc7998479c749a1f357e696117d8c34f9e635da64e0737561c91
context_sha256: 6b26c8ef70ae33d50f88b8cf8c8e6c96a430bb0730699f4a2b2a128eea5c89db
generated_at: 2026-12-24T23:40:10.120688+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/use-dictionary-aggregation.spec.ts

## Purpose
Vitest spec for the `useDictionaryAggregation` composable. It fakes `useLocalesStore` directly instead of mocking a transport. `fetchBundledDictionary` uses `import.meta.glob` rather than `orvalMutator`, so faking the store's fetches avoids mocking two unrelated loaders just to drive the composable's lookups.

## Key elements
- **Fixture constants**: `OWN_APP` (`'demo-fe'`) and `BACKEND_APP` (`'demo-be'`) are the app ids. The `capabilities` ref holds one dynamic language (`en`) and one static-only language. The `apps` ref holds the frontend and backend apps.
- **`entry(key, value)`**: builds a `LocaleEntry` for the `en` locale and `OWN_APP`.
- **Per-test answer vars**: `entriesAnswer`, `apiBaselineAnswer`, `appBaselineAnswer` and `fetchEntries` are reassigned in `beforeEach`. A test can swap `fetchEntries` to hold a read in flight.
- **Mocked store**: a `vi.mock` of the locales store module returns a fake store with `ownApp`, `capabilities`, `apps`, `loading`, `fetchApps`, `fetchLanguages`, `fetchAllEntries`, `fetchApiDictionary` and `fetchBundledDictionary`.
- **Mocked locale-overrides**: a `vi.mock` of the infrastructure locale-overrides module replaces `refreshRunningLocale` with `refreshRunningLocaleMock`.
- **Test coverage**:
  - Cell state (`entry`, `baseline` or `missing`), `entryAt`, `baselineAt` and `isMissing`.
  - Baseline source: the API baseline for the backend app, the bundled baseline for the own app, and none for other apps.
  - `allKeys` as the union of entry, baseline and pending keys, plus `addPendingKey` and `resetPendingKeys`.
  - `missingByTag` and `languages`, which skip static-only languages.
  - `hasBaseline`.
  - `afterWrite` asking for `refreshRunningLocale('en')`.
  - `putEntry` (adds a row, or replaces one with the same id) and `dropEntry`.
  - Stale-read handling in `loadLanguage`.

## Relationships
- Exercises `src/modules/locales/composables/use-dictionary-aggregation.ts`, the unit under test.
- Imports `LocaleAppKind` from `@api` and the `LocaleEntry` type from `@types`.
- Uses Pinia (`createPinia`, `setActivePinia`) and Vue `ref`.
- The other neighbors (the `scripts/*` tooling, `src/kernel/registry.ts`, `use-dictionary-cell-editor.ts`, `tests/cross-cutting/*` specs, and `tests/support/e2e/*` sweeps) are not referenced in the file's contents.

## Notes
- The refresh test only checks that the composable asks for `refreshRunningLocale('en')`. The bundle-plus-overrides merge itself is left to `locale-overrides.spec.ts`.
- The last test uses `Promise.withResolvers` to start a column read, call `putEntry`, and then resolve the read. It expects the written value to win and the next `loadLanguage` to take the newly fetched data.
- `refreshRunningLocaleMock` is never reset in `beforeEach`.
