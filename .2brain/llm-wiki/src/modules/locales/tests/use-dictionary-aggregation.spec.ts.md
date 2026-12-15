---
source: src/modules/locales/tests/use-dictionary-aggregation.spec.ts
generated_at: 2026-12-14T10:49:27.923067+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/use-dictionary-aggregation.spec.ts

## Purpose
Vitest unit tests for the `useDictionaryAggregation` composable. Rather than mocking the transport, they fake `useLocalesStore` (its three fetches resolve with per-test variables). This is because `fetchBundledDictionary` uses `import.meta.glob`, not `orvalMutator`, so faking the store is the boundary that avoids mocking two unrelated loaders.

## Key elements
- **Fixtures**: `OWN_APP` (`'demo-fe'`), `BACKEND_APP` (`'demo-be'`), a `capabilities` ref (one `dynamic` language `en`, one `static-only`), and an `apps` ref (frontend and backend).
- **`entry(key, value)`**: builds a `LocaleEntry` row for the `en` locale and own app.
- **Per-test answers**: `entriesAnswer`, `apiBaselineAnswer` and `appBaselineAnswer` feed the faked `fetchAllEntries`, `fetchApiDictionary` and `fetchBundledDictionary`. `fetchEntries` is swappable so a test can hold a read in flight.
- **Store mock** (`vi.mock('../store.ts')`): returns the faked store (`ownApp`, `capabilities`, `apps`, `loading`, `fetchApps`, `fetchLanguages` and the three fetches above).
- **Locale-overrides mock** (`vi.mock('@/infrastructure/locale-overrides.ts')`): stubs `refreshRunningLocale` with `refreshRunningLocaleMock`.
- **`beforeEach`**: sets a fresh Pinia and resets all answers.
- **Test cases**, covering:
  - `cellState`: `entry` beats `baseline`, which beats `missing`.
  - The baseline source: API for the backend app, bundled for the own app, and none for a third-party app.
  - `allKeys`: the union of entry, baseline and pending keys.
  - `addPendingKey` and `resetPendingKeys`.
  - `missingByTag` and `languages`, which skip static-only languages.
  - `hasBaseline`.
  - `afterWrite`, which asks the running app to refresh its locale.
  - `putEntry` (adds a row, or replaces one with the same id) and `dropEntry`.
  - A stale `loadLanguage` read that resolves after a write is ignored, and the next load is accepted.

## Relationships
- Tests `src/modules/locales/composables/use-dictionary-aggregation.ts` directly, the only listed neighbor this file imports.
- Uses `LocaleAppKind` from `@api` and the `LocaleEntry` type from `@types`.
- The other listed neighbors (audit, demo, e2e, mutation and pairing scripts, the kernel registry, `use-dictionary-cell-editor.ts`, the cross-cutting specs, and the e2e support files) are not imported or referenced in this file.

## Notes
- Every test calls `useDictionaryAggregation` with a `ref` app id, so the baseline source follows that app: own app means bundled, backend app means API, anything else means no baseline.
- The `afterWrite` test only proves the composable asks for a running-locale refresh. The file's comments say the bundle-plus-overrides merge is proven in a separate spec.
- Tests return promises (`.then` chains) instead of using `async`/`await`.
- The stale-read test uses `Promise.withResolvers` to hold a fetch open across a `putEntry` call.
