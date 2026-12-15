---
source: src/modules/locales/tests/entity-translations-leave-guard.spec.ts
source_sha256: aa248f3841196bab37b4a8a54701951f495689bfeb9ac17e1832a950792c19d2
context_sha256: a4178ce2f2fd4cf4cc8c59cd3c25b0ca992e22a83b76695d419559a7a3fb8bbb
generated_at: 2026-12-14T10:46:29.107338+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/entity-translations-leave-guard.spec.ts

## Purpose
A Vitest spec checking that the `isDirty` ref the translations screen (`EntityTranslations.vue`) passes to `useLeaveGuard` follows the draft state. It should read clean after load, dirty after a field edit, an added tab, or a saved tab marked for removal, and clean again once values match what the server holds.

## Key elements
- `guard`: a `vi.hoisted` holder that captures the `isDirty` ref the screen passes to the mocked `useLeaveGuard`. Tests read `guard.isDirty?.value`.
- Mock of `src/ui/composables/use-leave-guard.ts`: `useLeaveGuard` stores the ref in `guard` and returns a no-op `markSaved`.
- Mock of `vue-router`: keeps the original exports but overrides `useRoute` to return params `{ entityType: 'product', id: 'p1' }`.
- Mock of the locales store (`src/modules/locales/store.ts`): `useLocalesStore` returns refs for `capabilities` (empty) and `fallbackLocale` (`'en'`), since the screen reads them via `storeToRefs`. It also provides stubbed fetch and save functions. The fetched data has field `name`, source value `Shoe` and an `it` translation `Scarpa`.
- `mountScreen()`: mounts `EntityTranslations` with the Vuetify and i18n plugins. `TranslationTabs` is replaced by `TabsStub` and `RouterLink` is stubbed.
- `TabsStub`: a component with three buttons that emit the tab bar's events: `add-es` emits `add` with `'es'`, `remove-es` emits `remove` with `'es'`, and `remove-it` emits `remove` with `'it'`.
- `beforeEach`: sets a fresh Pinia, resets `guard.isDirty`, and loads the `en` locale.
- Tests in `describe('EntityTranslations leave guard')`:
  - Clean right after the load.
  - Dirty after editing the `name` textarea, and clean again when it is set back to `Scarpa`.
  - Dirty after adding the `es` tab, and clean once it is removed.
  - Dirty after marking the saved `it` tab for removal.

## Relationships
- Mounts and tests `src/modules/locales/views/EntityTranslations.vue`. The view's `useLeaveGuard(isDirty)` call, its `useRoute` params, its store usage, its `TranslationTabs` child and its `[data-field=name] textarea` markup are what the mocks and selectors depend on.

## Notes
- The tab bar is stubbed, so tab add and remove are driven purely by emitted events, not real tab UI.
- `TabsStub` and `mountScreen` are `const`s, and `mountScreen` references `TabsStub` before its definition. This works because `mountScreen` is only called inside tests.
