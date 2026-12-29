---
source: src/modules/locales/views/EntityTranslations.vue
source_sha256: f95a5a91b214f2a9c9eb07ac6dd11192e139997e46eec68eacd7d4916f1c369f
context_sha256: 9bc269d10f5d8c1c135cc225674554b4d766bacda4a7d6c8fb8d2544a58d0cc4
generated_at: 2026-12-29T06:04:28.969721+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/views/EntityTranslations.vue

## Purpose
The generic translation screen for any `translatables`-registered entity. It reads and patches `/translations/{entityType}/{id}`. It shows one editable tab per non-default language, with the entity's own (default-language) text read-only beside each field and a flag on rows that are out of date. Entry requires `translations.read` (the route's `meta.can`). Saving requires `translations.update`.

## Key elements
- **Component name block**: a plain `<script>` block that sets `name: 'EntityTranslationsPage'`. `<script setup>` can't declare a name itself.
- **Route-derived refs**: `entityType` and `entityId` are computed from `route.params`.
- **Store state** (from `useLocalesStore` via `storeToRefs`): `capabilities` (the language manifest), `fallbackLocale`, `loading`, and `savingEntityTranslations` (aliased `saving`).
- **`translatableLocales`**: the manifest minus the fallback locale.
- **Fetched state**: `source` (default-language text), `outdatedTags`, `rows`, `fieldNames`, `originalTags`. `fieldNames` comes from the response's own `fields`, the registry's declared list. It is not guessed from the rows.
- **`drafts`**: the editable state, one entry per open locale. An entry is either a field map or `null`, meaning the tab is marked for removal.
- **`openTags`**: the open tab order, from `useTranslationTabOrder`. The fallback locale comes first.
- **`activeTab`**: the tab currently shown.
- **`snapshotOf` / `baseline` / `isDirty`**: an order-independent string snapshot of the drafts, compared with the last load to detect unsaved changes.
- **`start`, `attempts`, `conflict`**: non-reactive and reactive bookkeeping for reconciling drafts after a save. `conflict` keeps Save shut until "Reload latest".
- **`load(place?)`**: fetches the languages and the entity's translations together, then rebuilds the page state. The optional `place` callback decides which drafts to show over the fresh rows. If it returns `undefined`, the screen stays as it is and `conflict` is raised.
- **`watch([entityType, entityId])`**: runs `load()` on mount (`immediate`) and whenever either route param changes. It also resets `attempts`.
- **`handleAddLocale(tag)`**: opens a tab. It restores the stored row's content if one existed, and otherwise starts every field blank.
- **`handleRemoveLocale(tag)`**: closes a tab. A tab the last fetch had a row for is set to `null`. A tab opened only this session is dropped.
- **`useBlockingError()`**: provides `saveError`, `reportSaveError`, `warnSaveError` and `clearSaveError`. A save failure blocks the Save button in place instead of going to the toast queue.
- **`useStaleRecord(...)`**: provides `isStale`, `handleStaleSave`, `reloadLatest` and `clearStale`. It handles the 412 case where something was written since the screen loaded.
- **`useLeaveGuard(isDirty, () => session.isAuth)`**: warns before unsaved drafts are lost to navigation.

The save handler and the template are beyond the visible portion of the file.

## Relationships
- **`../store.ts`**: `useLocalesStore` supplies `fetchLanguages`, `fetchEntityTranslations`, the manifest, `fallbackLocale` and the saving flag.
- **`../domain` (`index.ts`, `translation-drafts.ts`)**: imports `keepTypedSince`, `reconcileDrafts`, `toUpdateEntityTranslationsBody` and the `TranslationDrafts` type. These handle draft reconciliation and building the PATCH body, where blank fields become `null`.
- **`@/infrastructure/utils/logger.ts`**: it is a graph neighbor, but the visible portion of the file doesn't use it.
- **Shared infrastructure and UI**: `useSessionStore`, the error helpers (`absentIs`, `isAnswered`, `notifyErrorMessages`), `useBlockingError`, `useStaleRecord`, `useLeaveGuard`, `useTranslationTabOrder`, the `TranslationTabs` organism and the `InlineErrorAlert` molecule.
- **Tests**: `entity-translations-blank-tab.spec.ts`, `entity-translations-leave-guard.spec.ts` and `entity-translations-stale.spec.ts` exercise this screen. `tests/unit/scripts/contracts/shared-rules.spec.ts` is a related contract test.

## Notes
- The load and save errors are handled differently on purpose. A failed page load shows a toast. A failed save is a blocking in-place error on the Save button.
- `fetchLanguages` is refetched on every `load()`, not cached, because the signed-in user decides whether the manifest includes draft (`active: false`) languages. Its failure is toasted separately so the rows are still placed. Their read already holds the new `ETag`.
- The `attempts` list is cleared only if a fresh read differs from `start`, so a read that ran before a lost write landed doesn't forget what was sent.
- Saving doesn't call `markSaved` on the leave guard, because a save reloads in place and re-baselines the drafts.
- `start` is a `cloneDeep` copy, since the form fields edit `drafts` in place.
