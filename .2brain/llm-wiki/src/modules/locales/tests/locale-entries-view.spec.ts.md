---
source: src/modules/locales/tests/locale-entries-view.spec.ts
source_sha256: c9c00a82b96936d214ab4b0c21e823d8c520503b2243c889b7c2d081d0375ccd
context_sha256: 2e7fcec73fc65eadfee8d467f93fb375b1e2961c796b0109170b5a710281108a
generated_at: 2026-12-14T10:47:58.996417+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/locale-entries-view.spec.ts

## Purpose
Vitest component spec for the `LocaleEntries` screen. It covers two areas: how the screen behaves when a read fails (a load-failed panel with Retry versus "no entries yet", and keeping existing rows when a later read fails), and the inline value saves (one write per row at a time, drafts kept only while they differ from the stored value, and no leftover drafts after a delete or a replace import).

## Key elements
- `pageOf(count)`: builds a mocked list response with `count` rows (`entry-N`, locale `it`, app `demo-fe`, value `Valore`).
- `rowOf` / `pageWith`: build a single row and a page of explicit rows.
- `held<T>()`: wraps `Promise.withResolvers`, so a test decides when a write resolves.
- `guard` (via `vi.hoisted`): captures the arguments the screen passes to the mocked `useLeaveGuard`: `hasUnsaved`, `isSignedIn` and `commit`.
- Module mocks:
  - `src/ui/composables/use-leave-guard.ts` is replaced to record those arguments.
  - `src/ui/dialog.ts` has its confirm always resolve `true`.
  - `src/infrastructure/locale-overrides.ts` replaces only `refreshRunningLocale` with a spy.
  - `@api` replaces the list, replace, delete and bulk-replace calls with mocks, plus `listLocales`, `listLocaleApps` and `getLocale` with canned data.
- `router`: a memory-history router over the real module routes (`collectModuleRoutes(enabledModules)`) under `/:locale`, so the screen's links resolve.
- `openEntries()`: navigates to `/en/locales/it`, mounts `LocaleEntries` with the router, vuetify and i18n, and flushes promises.
- `typeInto`, `typeWithoutLeaving`, `shown`, `savedAs`: helpers that type into the value fields (with or without blur), read what a field shows, and build the answer a write gets.
- `openThree()`: opens three rows (two `demo-fe`, one `other-app`) with drafts typed into all of them, and stubs `replaceLocaleEntries`.
- Test groups:
  - `LocaleEntries failed load`: covers the failed first read, Retry, and a failed later read after a changed text filter.
  - `LocaleEntries inline saves`: covers a text typed back while the newer one is saving, which is written after it; no draft left behind a deleted row; and a replace import, which drops drafts of removed rows only for its own app.

## Relationships
- `src/modules/locales/views/LocaleEntries.vue`: the component under test. The spec relies on its `data-test` hooks (`entries-load-failed`, `entries-empty`, `entries-load-retry`, `entries-filter-text`, `entry-value-field`, `entry-delete`) and on the `EntriesImportDialog` child emitting `import`.
- `tests/support/stub.ts`: imports `asStub`.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at module load, before the mocks and router are used, so the module registry is wired for `collectModuleRoutes` and `enabledModules`.

## Notes
- `beforeEach` clears mocks, creates a fresh Pinia, defaults `listLocaleEntries` to an empty page, and awaits `loadLocale('en')`.
- In the "typed back" test the stored value is still `Valore` while the newer write is pending. The spec expects the second write to wait for the first: writes are `['Nuovo', 'Valore']`, in that order.
- The mount stubs `RouterLink`.
- The failed-later-read test relies on the changed text filter counting as a new query, so submitting the form searches again.
