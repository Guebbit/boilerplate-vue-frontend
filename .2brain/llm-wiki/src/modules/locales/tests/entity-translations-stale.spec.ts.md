---
source: src/modules/locales/tests/entity-translations-stale.spec.ts
source_sha256: a0af4950ae1ba13f2129cbb537b34640eaec83e8d12b98e6ed0591957985cf0b
context_sha256: daafbc178d4fca43c6262a4b2053d39dddc47a2cd5f1179c178710992a644781
generated_at: 2026-12-19T06:19:05.964442+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/entity-translations-stale.spec.ts

## Purpose
A Vitest spec that checks how the `EntityTranslations` screen handles a stale save. When a translations save is answered with HTTP 412 (the entity was edited after the screen loaded), the screen should say so in place and offer a "reload latest" action. Reloading must re-read the rows instead of resending the save.

## Key elements
- **`store` (via `vi.hoisted`)**: spies for `fetchEntityTranslations` and `saveEntityTranslations`, so the tests can count calls.
- **`vue-router` mock**: keeps the real module but overrides `useRoute` to return params `entityType: 'product'`, `id: 'p1'`.
- **`@/infrastructure/session.ts` mock**: `useSessionStore` returns `can: () => true` and `isAuth: true`.
- **`../store.ts` mock**: `useLocalesStore` returns `capabilities` and `fallbackLocale` (`'en'`) as refs, because the screen reads them via `storeToRefs`. It also returns a `fetchLanguages` that resolves to `[]`, plus the spies above.
- **`TabsStub`**: an inert component that renders an empty `div`. It replaces `TranslationTabs`, which is not under test.
- **`beforeEach`**:
  - Sets up a fresh Pinia and resets the spies.
  - The fetch resolves with one field (`name`), a source (`Shoe`, digest `d1`) and an `it` translation (`Scarpa`, not outdated).
  - The save rejects with `aProblem(412, [{ code: 'PRECONDITION_FAILED', ... }])`.
  - Calls `loadLocale('en')`.
- **Test `warns on a 412 and reloads the rows on request, without resending the save`**:
  - Mounts `EntityTranslations` with the `vuetify` and `i18n` plugins, stubbing `TranslationTabs` and `RouterLink`.
  - Clicks `[data-test=entity-translations-save]`, then `[data-test=entity-translations-reload-latest]`.
  - Asserts `saveEntityTranslations` was called once and `fetchEntityTranslations` twice (initial load plus reload).

## Relationships
- **`src/modules/locales/views/EntityTranslations.vue`**: the component under test. The spec drives it through its `data-test` hooks and mocked store.
- **`tests/support/unit/fixtures.ts`**: provides `aProblem`, which builds the 412 problem the mocked save rejects with.
- It also uses `@/i18n` (`i18n`, `loadLocale`) and `@/ui/vuetify`, and replaces the locales store and session store with mocks.

## Notes
- The test does not assert the visible warning text. It checks only the call counts on the save and fetch spies.
- Because `useLocalesStore` is mocked as a plain object, any extra store members the screen starts to use must be added to the mock.
