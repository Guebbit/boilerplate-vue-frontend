---
source: src/modules/locales/views/LocalesList.vue
source_sha256: 35017252fb993e52c9ae4aaa48f9206beaf65b078f9f130e6fb76e0eea21f9c6
context_sha256: 98479b70ac176601f6e85b877837bd5165027e4ba597afc0f4080b2053a94f75
generated_at: 2026-12-14T10:51:13.450929+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/views/LocalesList.vue

## Purpose
Route view for the languages board: a CRUD screen over the merged language manifest. It lists `Language` rows from both tiers, writes through the locales store's language wrappers, and opens the shared create/edit dialog. `static`-only languages (deployed files with no dynamic record) are shown with their facts but no action buttons. `active` never hides a row here; it only controls whether visitors can select the language.

## Key elements
- **Named component block** — a plain `<script>` exporting `name: 'LocalesListPage'`, which gives the SFC a stable name for devtools and `<KeepAlive>`.
- **Store slice** — `capabilities`, `apps`, `defaultLocale`, `fallbackLocale` and `loading` come from `storeToRefs(useLocalesStore())`.
- **`tableHeaders`** — a computed list of `CoreDataTableHeader<Language>` columns: tag, name, native name, direction, apps, source, entries, revision, active, and a `synthetic` actions column rendered through the `item.actions` slot.
- **`openCreate` / `openEdit`** — open the dialog with `editing` unset (create) or set to a row (edit). `openEdit` also calls `fetchLanguage(tag)`, because only the item read supplies the `ETag` that the save sends as `If-Match`.
- **`handleSave`** — calls `editLanguage` (name, nativeName, direction) or `createLanguage`, toasts success and closes the dialog. On failure it first tries `handleStaleSave`. Otherwise it passes the error to the dialog's `applyServerErrors` and falls back to `reportSaveError` for unmapped errors.
- **`useStaleRecord`** — handles a 412 on save. `reloadLatest` re-fetches the language, closes the dialog, waits a tick and reopens it on the fresh row.
- **`handleSwitch`** — wrapped in `singleFlight`. It calls `activateLanguage` or `deactivateLanguage` and toasts the result. Errors go to `reportDeleteError`.
- **`handleDelete`** — wrapped in `singleFlight`. It shows a `useDialogStore().confirm` that names the cost, with a different message for an active language and a pluralised entry count. If accepted, it calls `removeLanguage`.
- **`useBlockingError` instances** — one for the dialog (`saveError`) and one for row actions (`deleteError`, shown in an alert above the board).
- **`appKind(id)`** — looks up an app's kind for chip colour and hint, defaulting to `frontend`.
- **`load` / `loadFailed` / `onAmbientError`** — on mount, fetches languages and apps. Failures are toasted. A failed languages read also sets `loadFailed`, so the page doesn't claim there are no languages.
- **`rowActionSize`** — from `useTouchFriendlySize`, used to size the row buttons.
- **Template** — root `#locales-list-page` with an intro text and a `dictionary-link` button to the `LocalesDictionary` route via `routerLinkI18n`. The rest of the template is not covered here.

## Relationships
- **`src/modules/locales/store.ts`** — `useLocalesStore` supplies all data and writes: `fetchLanguages`, `fetchLanguage`, `fetchApps`, `createLanguage`, `editLanguage`, `activateLanguage`, `deactivateLanguage` and `removeLanguage`.
- **`src/modules/locales/components/LanguageFormDialog.vue`** — the create/edit dialog. The view holds a ref to it to call `applyServerErrors`, and renders `saveError` through its `error` slot.
- **`src/infrastructure/utils/logger.ts`** — no direct use in the visible part of this file.
- **`src/modules/locales/tests/languages-list-actions.spec.ts`, `src/modules/locales/tests/confirm-once.spec.ts`** — specs for this view's row actions and its confirm-once behaviour. The latter likely relates to the `singleFlight`-wrapped delete confirm.
- **Shared helpers** — `useBlockingError`, `useStaleRecord`, `useAmbientError`, `singleFlight`, `useDialogStore`, `useTouchFriendlySize`, `DataTable`, `InlineErrorAlert`, `ListEmptyState` and `useNotificationsStore` from `@guebbit/vue-toolkit` (for toasts).

## Notes
- The dialog's save failures appear inline or as field errors. Row-action failures appear in one alert above the board. Success outcomes are toasts.
- `singleFlight` on `handleSwitch` and `handleDelete` guards against repeated triggers.
- Switch and delete buttons are meant to show only when the server says the action would be accepted (for example `actions.delete`). The API deletes an active language directly, and the confirm message is the only friction.
