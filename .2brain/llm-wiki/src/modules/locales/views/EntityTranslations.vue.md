---
source: src/modules/locales/views/EntityTranslations.vue
source_sha256: 54adbc1a9fdb7533ccb87d03194376c816fa5559dc86eb3621977fc525023cd4
context_sha256: 586eca6fee09fd43af2bc914e8bf5f881910c49766783dbd658ccc3801777f3b
generated_at: 2026-12-24T23:40:48.773704+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/views/EntityTranslations.vue

## Purpose
The generic translation screen for any `translatables`-registered entity. It reads and writes `GET`/`PATCH /translations/{entityType}/{id}` and shows one tab per non-default language. Each tab edits the entity's translated fields. The entity's own default-language text appears read-only beside them, and out-of-date rows are flagged. Entry requires `translations.read` (the route's `meta.can`), and saving requires `translations.update`. The field list comes from the response's `fields`, which is the registry's declared list. It is not guessed from the fetched rows.

## Key elements
- **Named script block**: exports `name: 'EntityTranslationsPage'` for devtools and `<KeepAlive>`, alongside `<script setup>`.
- **`entityType` / `entityId`**: computed from the route params.
- **`source`, `outdatedTags`, `rows`, `fieldNames`**: state filled by the last fetch. These are the default-language text, the locales whose rows are outdated, the raw rows, and the declared fields.
- **`drafts`**: the editable state, keyed by locale. Each value is a field map to upsert, or `null` for a tab marked for removal.
- **`originalTags`**: the locales the last fetch had rows for. It decides whether removing a tab sends `null` or just drops the tab.
- **`translatableLocales`**: the store's `capabilities` minus the fallback locale.
- **`openTags`**: from `useTranslationTabOrder`, with the fallback locale first.
- **`activeTab`**: the tab currently shown.
- **`snapshotOf` / `baseline` / `isDirty`**: an order-independent JSON snapshot of the drafts. It is compared against the state `load()` last set.
- **`load()`**: refetches languages and entity translations together, rebuilds all of the state above, and re-baselines. Failures go to toasts through `notifyErrorMessages`. A `watch` on `[entityType, entityId]` with `immediate: true` calls it.
- **`handleAddLocale`**: opens a tab. It restores the fetched row's content if one exists. Otherwise it starts every declared field blank.
- **`handleRemoveLocale`**: marks a previously fetched tab `null`, or deletes a tab opened this session. It moves `activeTab` if the removed tab was active.
- **`handleSave`**: builds the body with `toUpdateEntityTranslationsBody(drafts)` and calls `saveEntityTranslations`. On success it toasts and reloads. On failure it first tries `handleStaleSave` and otherwise calls `reportSaveError`.
- **`useBlockingError`**: holds the save button's in-place error (`saveError`), separate from toasts.
- **`useStaleRecord`**: handles a 412 response. `reloadLatest` re-runs `load()` and discards the drafts.
- **Template**: a back button to `LocalesList` via `routerLinkI18n`, an `entityType / entityId` label, and a card containing `TranslationTabs` (`v-model` on `activeTab`, with `add` and `remove` events). `InlineErrorAlert` is imported. The rest of the template is not covered here.

## Relationships
- **`src/modules/locales/store.ts`** (`useLocalesStore`): supplies `capabilities`, `fallbackLocale`, `loading` and `savingEntityTranslations` (aliased to `saving`). It also supplies the actions `fetchLanguages`, `fetchEntityTranslations` and `saveEntityTranslations`.
- **`src/modules/locales/domain/index.ts`** (re-exporting `translation-drafts.ts`): provides `toUpdateEntityTranslationsBody`. It turns drafts into the PATCH body, with blank fields becoming `null`.
- **`src/infrastructure/utils/logger.ts`**: listed as a graph neighbor, but the visible part of the file doesn't use it.
- **`src/modules/locales/tests/entity-translations-leave-guard.spec.ts`**: tests the unsaved-changes leave guard (`useLeaveGuard`).
- **`src/modules/locales/tests/entity-translations-stale.spec.ts`**: tests the 412 stale-record handling.
- **Shared helpers**: the file also imports `useLeaveGuard`, `useTranslationTabOrder`, `useBlockingError`, `useStaleRecord`, `notifyErrorMessages`, `useSessionStore`, `TranslationTabs`, `InlineErrorAlert`, and `useNotificationsStore` from `@guebbit/vue-toolkit`.

## Notes
- `load()` refetches the language manifest every time. Who is signed in decides whether draft (inactive) languages appear, and the session can change under an open store.
- A successful save does not call `markSaved` on the leave guard. The reload in place re-baselines the drafts.
- Blank fields are sent as `null` to clear them. An empty string would be a 422, and a dropped key would keep the stored value.
- Save failures block the button in place. Load failures use toasts, as the file's comment says, per `docs/understand/request-flow.md`.
- A 412 means the entity was edited after the screen loaded. "Reload latest" replaces the drafts with the server's rows and refreshes the `ETag` for the next save.
