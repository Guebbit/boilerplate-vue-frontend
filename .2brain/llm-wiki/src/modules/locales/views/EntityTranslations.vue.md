---
source: src/modules/locales/views/EntityTranslations.vue
source_sha256: 7893f89be37d033e53727bd025e230242ae394aa16e19731fb3900f1c99babcf
context_sha256: 586eca6fee09fd43af2bc914e8bf5f881910c49766783dbd658ccc3801777f3b
generated_at: 2026-12-14T10:50:08.241386+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/views/EntityTranslations.vue

## Purpose
The generic translation screen for any `translatables`-registered entity (e.g. a note or a shop product). It reads and writes `/translations/{entityType}/{id}`, showing one tab per language (excluding the default). Each tab edits the entity's translated fields, with the entity's own default-language text shown read-only beside them, and out-of-date rows are flagged. Entry requires `translations.read` (the route's `meta.can`). Saving requires `translations.update`.

## Key elements
- **Component name block**: a plain `<script>` block exporting `name: 'EntityTranslationsPage'`, since `<script setup>` cannot declare a name.
- **`entityType` / `entityId`**: computed from the route params.
- **`source`, `outdatedTags`, `rows`, `fieldNames`**: state from the last fetch.
  - `source` holds the default-language text.
  - `outdatedTags` lists the locales whose rows were written from a stale source text.
  - `rows` holds the fetched translation rows.
  - `fieldNames` is the registry-declared field list from the response's `fields`, not inferred from the rows.
- **`translatableLocales`**: the store's `capabilities` minus the `fallbackLocale`.
- **`drafts`**: a record per open locale, holding either a field object or `null` for a tab marked for removal.
- **`originalTags`**: the locales the last fetch had a row for. It decides whether closing a tab sends `null` or just drops the draft.
- **`openTags`**: derived from `drafts` through `useTranslationTabOrder`, with the fallback locale first.
- **`activeTab`**: the tab currently shown.
- **`snapshotOf`, `baseline`, `isDirty`**: an order-independent JSON snapshot of the drafts, compared against the last loaded state to detect unsaved changes.
- **`load()`**: fetches the language manifest and this entity's translations in parallel, then rebuilds all the state above. Failures show as toasts via `notifyErrorMessages`. A `watch` on `[entityType, entityId]` with `immediate: true` calls it on mount and on route change.
- **`handleAddLocale(tag)`**: opens a tab. It restores the original row's fields if one existed, otherwise starts every known field blank.
- **`handleRemoveLocale(tag)`**: marks a previously saved tab `null`, or drops a tab opened this session. If the closed tab was active, it moves to the first open tab.
- **`handleSave()`**: builds the body with `toUpdateEntityTranslationsBody`, calls `saveEntityTranslations`, shows a success toast and reloads. A 412 goes to the stale handler. Any other error is reported through `reportSaveError`.
- **`useBlockingError`**: provides `saveError`, `reportSaveError`, `warnSaveError` and `clearSaveError`. Save failures block the button in place instead of going to the toast queue.
- **`useStaleRecord`**: provides `isStale`, `handleStaleSave` and `reloadLatest`. On a 412, "Reload latest" discards the drafts for the server's rows.
- **Template**: a back link to `LocalesList`, an `entityType / entityId` subject label, and a card with `TranslationTabs` wired to `v-model="activeTab"`, `:locales`, `:open-tags`, `@add` and `@remove`. The visible template is cut off partway through.

## Relationships
- **`src/modules/locales/store.ts` (`useLocalesStore`)**: supplies `capabilities`, `fallbackLocale`, `loading` and `savingEntityTranslations` (via `storeToRefs`), plus the `fetchLanguages`, `fetchEntityTranslations` and `saveEntityTranslations` actions.
- **`src/modules/locales/domain/index.ts` and `src/modules/locales/domain/translation-drafts.ts`**: `toUpdateEntityTranslationsBody` is imported from `../domain` and converts drafts into the request body. Blank fields become `null`, and `null` marks a tab for deletion.
- **`src/infrastructure/utils/logger.ts`**: listed as a graph neighbor, but the visible portion of this file doesn't use it.
- **Tests**: `entity-translations-leave-guard.spec.ts` and `entity-translations-stale.spec.ts` cover the unsaved-changes guard and the stale-save (412) flow.

## Notes
- The field set always comes from the response's `fields`. Otherwise a field that no row has filled in yet would never be offered for editing.
- A blank field is sent as `null` (clear it). An empty string would be a 422, and a dropped key would keep the stored value.
- `useLeaveGuard` has no `markSaved` call, because a successful save reloads in place and re-baselines the drafts. It is enabled by `session.isAuth` from `useSessionStore`.
- `fetchLanguages()` runs on every `load()` rather than being cached. The signed-in user decides whether the manifest includes draft (inactive) languages, and the session can change under an open store.
- A save error blocks the save button in place. A load error is a toast.
- Other imports (`useLeaveGuard`, `useTranslationTabOrder`, `useStaleRecord`, `useBlockingError`, `notifyErrorMessages`, `TranslationTabs`, `InlineErrorAlert`) are shared composables and components outside the listed graph neighbors.
