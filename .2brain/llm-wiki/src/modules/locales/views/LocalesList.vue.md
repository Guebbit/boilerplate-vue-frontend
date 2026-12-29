---
source: src/modules/locales/views/LocalesList.vue
source_sha256: 85961eea8b362b64e744652475d6e6fdd42a0c318699dfe69a5ea45578aca59c
context_sha256: c0be10d65aef8c318d5e0636cacc427ecd9f94fcfdc10c0a190dff7b40d70c8b
generated_at: 2026-12-29T06:05:19.603117+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/views/LocalesList.vue

## Purpose
Route view for the languages board: a CRUD screen over the merged language manifest. It lists every `Language` the deployment offers (both `static` and dynamic tiers), writes through the locales store's explicit language wrappers, and opens the shared create/edit dialog. `static`-only rows are shown read-only, with no action buttons. `active` never hides a row here. It only controls whether visitors can select the language.

## Key elements
- **Component name block**: a separate `<script>` block exports `name: 'LocalesListPage'`, because `<script setup>` can't declare a name. The name is used by devtools and `<KeepAlive>`.
- **Store bindings**: `useLocalesStore()` is held whole. `storeToRefs` supplies `capabilities`, `apps`, `defaultLocale`, `fallbackLocale` and `loading`.
- **`tableHeaders`**: computed `DataTable` columns (tag, name, nativeName, direction, apps, source, entryCount, revision, active, plus a synthetic `actions` column). Titles come from i18n keys under `locales-list-page.*`.
- **`formOpen` / `editing` / `languageDialog`**: dialog state. `editing` is the row being edited, and `undefined` means create. `languageDialog` is a ref to `LanguageFormDialog`, used for its `applyServerErrors`.
- **`useBlockingError` (two instances)**:
  - `saveError` with `reportSaveError`, `warnSaveError` and `clearSaveError` is shown inside the dialog.
  - `deleteError` with `reportDeleteError` and `clearDeleteError` is for row actions (activate, deactivate, delete) and is shown in one alert above the board.
- **`openCreate()`**: clears `editing`, opens the dialog, resets `conflict` and clears the save error.
- **`openEdit(language)`**: opens the dialog on the row, then calls `localesStore.fetchLanguage(tag)`. That per-item read supplies the `ETag` the save later sends as `If-Match`. If the fresh `name`, `nativeName` or `direction` differs from the row, `conflict` is set and Save stays locked.
- **`conflict`**: a ref that locks Save until "Reload latest".
- **`useStaleRecord`**: handles a 412 on save. `reloadLatest` re-fetches the language, closes the dialog, waits a `nextTick`, then reopens it on the fresh row so the form refills and the `ETag` refreshes. It exposes `isStale` and `handle` (used as `handleStaleSave`).
- **`rereadIfUnanswered(error)`**: re-fetches the language list when a write got no answer (unanswered, or a 502/504), since the write may have succeeded. It is not awaited.
- **`handleSave(fields)`**: edits (`name`, `nativeName`, `direction`) or creates (all fields). It shows a success toast through `addMessage`, tracks `savingLanguage`, and closes the dialog on success. On failure:
  - A stale 412 sets `conflict`.
  - Other errors trigger `rereadIfUnanswered`.
  - `applyServerErrors` maps errors to form fields, falling back to `reportSaveError`.
  - It returns early if `conflict` is set, so Enter or a script can't submit past the locked button.
- **`handleSwitch(language, active)`**: wrapped in `singleFlight`. Calls `activateLanguage` or `deactivateLanguage`, toasts on success, and reports failure through `deleteError`.
- **`handleDelete(language)`**: wrapped in `singleFlight`. Opens `useDialogStore().confirm(...)` with a message that names the entry count, and a different one for active languages. The delete itself is offered only when the server's `actions.delete` allows it. The rest of the handler is beyond what this page documents.
- **Other imports**: `useTouchFriendlySize` (`rowActionSize` for the row buttons), `useAmbientError` (`onAmbientError`), and `isAnswered`/`absentIs`. UI pieces are `ListEmptyState`, `InlineErrorAlert`, `DataTable` and lucide icons.

## Relationships
- **`../store.ts`**: the `useLocalesStore` data source. This view calls `fetchLanguage`, `fetchLanguages`, `createLanguage`, `editLanguage`, `activateLanguage` and `deactivateLanguage`.
- **`../components/LanguageFormDialog.vue`**: the shared create/edit dialog. This view drives it with `formOpen`, `editing`, `conflict`, the save error and `handleSave`, and calls its `applyServerErrors`.
- **`@/infrastructure/utils/logger.ts`**: listed as a graph neighbor. No direct use appears in the visible portion.
- **Tests** (`confirm-once.spec.ts`, `dialog-save-lock.spec.ts`, `languages-list-actions.spec.ts`): specs for this view's behavior. By name they cover the single confirmation on delete, the Save lock during a conflict or save, and the row actions.

## Notes
- Write failures are split by where they surface. Dialog saves block the dialog in place (`saveError`), and the success path uses a toast. Row actions use the board-level `deleteError` alert. The code points to `docs/understand/request-flow.md` for the rationale.
- Row action buttons use the `item.actions` slot of the synthetic `actions` column and are shown only when the server says the action would be accepted.
- Editing sends only `name`, `nativeName` and `direction`. `tag` is only used on create, and `active` goes through the separate switch actions.
