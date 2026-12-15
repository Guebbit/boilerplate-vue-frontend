---
source: src/modules/locales/components/LanguageFormDialog.vue
source_sha256: bc293803c85a7d00ce4054bd3eebb20b87f7373837e7217c20c45cbf7c407686
context_sha256: ee76ac63562534ac6ed2851958b3d5692e7aa518b47b919393774709fe252139
generated_at: 2026-12-14T10:42:34.051592+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/components/LanguageFormDialog.vue

## Purpose
A single create-or-edit dialog for one language. When a `language` prop is passed it edits that language; otherwise it creates one. The form is schema-validated and emits the saved fields upward. It does no error handling of its own, and the parent owns the open state and the actual save.

## Key elements
- **Props**: `language?` (`Language`; absent means create) and `saving?` (disables and shows loading on the submit button, so a double submit can't send the write twice).
- **`v-model`** (`isOpen`, required boolean): open state, declared with `defineModel`.
- **Emit `save`**: payload `{ tag, name, nativeName, direction, active }`. `tag` is only meaningful on create.
- **`isEdit`**: computed, true when `language` is defined.
- **`useStructureFormValidation`** (from `@guebbit/vue-toolkit`): provides `form`, `formErrors`, `showFormErrors`, `handleSubmit`, `setForm` and `applyServerErrors`. It uses `localesLanguageEditSchema` in edit mode and `localesLanguageSchema` in create mode. It revalidates when the i18n `locale` changes. On invalid input it raises a toast with `generic.fix-errors`.
- **Open watcher**: each time `isOpen` becomes true, `setForm` refills the form from `language`. Defaults are empty strings, `ltr` and `active: true`.
- **`directionOptions`**: the `ltr` and `rtl` options for the select, with translated titles.
- **`handleSave`**: calls `handleSubmit` and emits `save` with the validated fields.
- **`defineExpose({ applyServerErrors })`**: lets the parent put a server refusal on the field it names.
- **Template**: a `DialogShell` with `DIALOG_MAX_WIDTH.form`, containing text fields for tag, name and native name, a direction select, and an `active` switch. The switch is shown only on create. Field errors go through `fieldErrorProps` and are shown only when `showFormErrors` is true.
- **`error` slot**: rendered above the buttons so the parent can show its own `InlineErrorAlert`.
- **`data-test` hooks**: `language-form`, `language-tag`, `language-name`, `language-native-name`, `language-active` and `language-save`.

## Relationships
- `src/modules/locales/schemas.ts` supplies `localesLanguageSchema` (create) and `localesLanguageEditSchema` (edit).
- `src/modules/locales/views/LocalesList.vue` uses it for the row edit. `src/modules/locales/views/LocalesDictionary.vue` uses it for add. Each fills the `error` slot with its own state.
- `src/modules/locales/tests/form-dialogs.spec.ts` covers the dialog, using the `data-test` selectors.
- `src/modules/locales/index.ts` is a graph neighbor of this file. The file's content shows no direct interaction with it.
- `src/modules/account/views/TwoFactorChallenge.vue` is also a graph neighbor. The content shows no direct interaction with it.
- It relies on `DialogShell`, `fieldErrorProps` and `DIALOG_MAX_WIDTH` from `@/ui`, plus `useNotificationsStore` from `@guebbit/vue-toolkit`.

## Notes
- Two separate schemas are used instead of one conditional rule, so the tag's required-ness is readable. On edit the tag field is shown disabled, not hidden, because every entry references it and the API keeps it immutable.
- The form refills on every open, not on mount. The dialog is a single reused instance, so earlier values must not leak into a new create.
- The submit button is never disabled on validity. `handleSubmit` shows the messages, because a button that can't be pressed explains nothing.
- On edit, `active` is not editable here. Existing languages are toggled by their own activate and deactivate buttons on the board.
- A parent save can still fail after local validation passes, for example a duplicate tag or a transport failure. The parent handles that through the `error` slot and `applyServerErrors`. It blocks the dialog only when `applyServerErrors` returns false.
- `addMessage` is destructured from `useNotificationsStore()`. Its only use in the file is the invalid-form toast.
