---
source: src/modules/locales/tests/locale-entries-url.spec.ts
source_sha256: ffeee00826c814c121fa9e4c94557bb2f9c1094b9e3c1f05dcba597760127053
context_sha256: 3bcbc44add35c9444018baa98fb70cee58d19ca70b7faba74e603287846998f7
generated_at: 2026-12-14T10:47:42.802139+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/locale-entries-url.spec.ts

## Purpose
A Vitest unit test that checks the locale entries screen (`LocaleEntries.vue`) reads its filter and page state from the URL. A link that names an app, a text filter and a page should open the list there, and the first data read should request exactly those values.

## Key elements
- `wireModulesIntoCore()`: called at module load, before the mocks and the router are set up. It wires the modules into the core.
- `emptyPage`: helper that resolves an empty entries page (`items: []`, `totalItems: 0`, `totalPages: 0`).
- `vi.mock('@api', ...)`: keeps the real `@api` exports and replaces `listLocaleEntries`, `listAppLocaleEntries`, `listLocales` and `listLocaleApps` with `vi.fn` stubs that return empty data.
- `router`: a memory-history router with a `/:locale` parent route (component `RouterView`). Its children come from `collectModuleRoutes(enabledModules)`, so it uses the real route tree and the screen's links resolve.
- `beforeEach`: clears the mocks, activates a fresh Pinia and loads the `en` locale.
- Test `reads the app, text and page its link names`:
  - Pushes `/en/locales/it?app=demo-fe&text=ciao&page=2`.
  - Mounts `LocaleEntries` with the router, Vuetify and i18n plugins and `RouterLink` stubbed.
  - Flushes promises.
  - Asserts `listAppLocaleEntries` was called with `'it'`, `'demo-fe'` and an object containing `page: 2` and `text: 'ciao'`.

## Relationships
- `src/modules/locales/views/LocaleEntries.vue`: the component under test. It must call `listAppLocaleEntries` from the route's locale and query.
- `tests/support/unit/wire-modules.ts`: supplies `wireModulesIntoCore`. It is imported by relative path with a `.ts` extension.
- It also uses `@/i18n`, `@/ui/vuetify`, `@/kernel/registry` and `@/modules` to build the mounting environment.

## Notes
- The `@api` mock is a partial mock. Only the four list functions are stubbed.
- The assertion uses `expect.objectContaining`, so other options in the call are not checked.
- The test only covers the app-scoped read (`listAppLocaleEntries`). It does not assert on `listLocaleEntries`.
