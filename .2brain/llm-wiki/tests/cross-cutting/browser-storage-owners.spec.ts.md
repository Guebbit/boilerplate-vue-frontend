---
source: tests/cross-cutting/browser-storage-owners.spec.ts
source_sha256: 6fbce852b52e2f8009e548d3677d6f1d25652f42fa292f471e5a6010e62363c5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:36:05.606260+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/browser-storage-owners.spec.ts

## Purpose
A cross-cutting Vitest test (gated by `// requires-module: site`) that guards ownership of browser cookies and storage keys. It mounts the `site` module's privacy-page table with the contributions of every enabled module, with analytics and crash reports on. It then checks that each entry in `BROWSER_STORAGE_ITEMS` appears as exactly one row. A key that no module lists would be missing from the page, and a key that two modules list would appear twice.

## Key elements
- **Single test** (`the privacy page storage table`): mounts `BrowserStorageTable` with the Vuetify plugin and Pinia. It provides `SLOTS_KEY` with `collectModuleSlots(enabledModules)`.
- **`expected`**: ids from `browserStorageFor({ analytics: true, faro: true })`.
- **`rendered()`**: collects ids from `[data-test^="storage-row-"]` elements, strips the `storage-row-` prefix, and sorts them.
- **Assertions**:
  - `vi.waitFor` waits until the rendered ids equal the sorted expected ids, because the contributions are lazy components.
  - After `flushPromises`, the test asserts that more than 10 items are expected, so the check isn't vacuous.
  - It then asserts the rendered ids still equal the expected ids, so nothing is duplicated.
- **Mocks**:
  - `isAnalyticsConsentEnabled` returns `true`.
  - `readFaroConfig` returns a test URL.
  - `loadConfig` resolves `undefined`, and `publicConfig` is `{ value: undefined }`.
  - `vue-i18n`'s `useI18n` returns the key as the translation.

## Relationships
The dependency graph lists no neighbors, so the file has no tracked dependencies on other files. It is a standalone spec that exercises the app's registered modules through the kernel registry (`collectModuleSlots`, `SLOTS_KEY`, `enabledModules`) and the shared Vuetify instance.

## Notes
- The comparison is between sorted id arrays, so a missing row and a duplicate row both fail it.
- The config mocks exist because the session config and the human-check provider are read on mount, and neither answers in this test.
