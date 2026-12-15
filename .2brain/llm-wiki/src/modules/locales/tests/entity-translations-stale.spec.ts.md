---
source: src/modules/locales/tests/entity-translations-stale.spec.ts
generated_at: 2026-12-14T10:46:41.897275+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/entity-translations-stale.spec.ts

## Purpose
A Vitest spec for the `EntityTranslations` screen. It checks the stale-save path. When saving translations returns HTTP 412 (the entity was edited after the screen loaded), the screen shows the conflict in place and offers a "reload latest" action. Reloading must re-read the rows and must not resend the save.

## Key elements
- `store` (`vi.hoisted`): spies for `fetchEntityTranslations` and `saveEntityTranslations`, so the tests can count calls.
- `vi.mock` blocks:
  - `vue-router`: `useRoute` returns `{ entityType: 'product', id: 'p1' }`.
  - `src/infrastructure/session.ts` (imported as `@/infrastructure/session.ts`): `useSessionStore` returns `can: () => true` and `isAuth: true`.
  - The locales module's `store.ts` (`src/modules/locales/store.ts`, imported as `../store.ts`): `useLocalesStore` returns `capabilities` and `fallbackLocale` (`'en'`) as real `ref`s, because the screen reads them via `storeToRefs`. It also returns a stub `fetchLanguages` and the spied store methods.
- `TabsStub`: an inert component (renders an empty `div`) that replaces `TranslationTabs`.
- `beforeEach`:
  - Sets a fresh Pinia.
  - Makes fetch resolve with field `name`, source `Shoe` (digest `d1`), and an `it` translation `Scarpa` that is not outdated.
  - Makes save reject with `aProblem(412, [{ code: 'PRECONDITION_FAILED', ... }])`.
  - Awaits `loadLocale('en')`.
- Test `warns on a 412 and reloads the rows on request, without resending the save`:
  - Mounts the view with the `vuetify` and `i18n` plugins, `TranslationTabs` stubbed to `TabsStub` and `RouterLink` stubbed.
  - Clicks `[data-test=entity-translations-save]`, then `[data-test=entity-translations-reload-latest]`.
  - Asserts save was called once and fetch twice.

## Relationships
- `src/modules/locales/views/EntityTranslations.vue`: the component under test. The spec relies on its `data-test` hooks (`entity-translations-save`, `entity-translations-reload-latest`) and its use of the store, router and session.
- `tests/support/unit/fixtures.ts`: supplies `aProblem`, which builds the 412 problem response that the mocked save rejects with.

## Notes
- The test asserts only call counts. It does not check that a warning message is rendered, even though the module doc says the screen "says so in place".
- The mocked `useRoute` and session store fix the route params and permissions, so the test does not exercise permission-denied or other-route cases.
