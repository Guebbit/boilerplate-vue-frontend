---
source: src/modules/locales/components/EntryFormDialog.vue
source_sha256: a5d7b92f9bae25253e28be31f3b3785f8093f9800c28b81c0a78fb3dc4cc1680
context_sha256: c853b352bb72f7ff745bacabcac48d5101af5ba5a43474590219fdf9d1bf9315
generated_at: 2026-12-29T06:03:17.900321+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/components/EntryFormDialog.vue

## Purpose
The "add one entry" dialog for the locales module. It holds a schema-validated form (app, key, value) that resets on every open and emits the saved fields to its parent. It only adds entries. A stored entry's key is immutable and its value is edited inline in the table. The dialog does no store access and handles no save errors itself.

## Key elements
- **Props**:
  - `apps`: the `LocaleAppDescriptor[]` the select offers.
  - `initialApp`: the preselected app.
  - `tag`: the language the word is written in.
  - `direction`: the language's writing direction.
  - `saving`: whether the parent's save is in flight.
- **`v-model`** (`isOpen`): a required boolean, declared with `defineModel`.
- **Emit `save`**: sends `{ app, key, value }` after validation passes.
- **Slot `error`**: rendered above the buttons. The parent puts its `InlineErrorAlert` here for save failures that happen after this form validated clean, such as a duplicate key or a transport failure.
- **`useStructureFormValidation`**: validates against `localesEntrySchema`.
  - It revalidates when the i18n `locale` changes.
  - On an invalid submit it shows a `generic.fix-errors` toast through `useNotificationsStore().addMessage`.
- **`defaultApp`**: `initialApp`, else the first app in the registry, else `''`.
- **`watch(isOpen)`**: calls `setForm` with the default app and empty key and value each time the dialog opens.
- **`appOptions`**: maps apps to `{ value: id, title: "label (id)" }`.
- **`handleSave`**: runs `handleSubmit` and emits `save` on success.
- **`defineExpose({ applyServerErrors })`**: lets the parent attach a server refusal that names a field (for example `key`) to that field. The parent blocks the dialog only when this returns false.
- **Template**: a `DialogShell` containing a `v-card` and a form.
  - Fields are a `v-select` for app, a `v-text-field` for key (monospace, with a persistent hint) and an auto-growing `v-textarea` for value.
  - The textarea carries `lang` and `dir` from the props.
  - Buttons are Cancel and Save.
  - Test hooks are `data-test` attributes: `entry-form`, `entry-app`, `entry-key`, `entry-value`, `entry-cancel` and `entry-save`.

## Relationships
- **`../schemas.ts`**: supplies `localesEntrySchema`, which drives validation.
- **`views/LocaleEntries.vue`**: the parent page. It supplies the props and handles `save`. It can fill the `error` slot and call the exposed `applyServerErrors`.
- **`tests/form-dialogs.spec.ts`**: exercises this dialog.
- **Shared UI**: `DialogShell`, `DIALOG_MAX_WIDTH.wide` and `fieldErrorProps` come from `@/ui`.
- **`@guebbit/vue-toolkit`**: provides the notifications store and the form validation composable.
- **`@types`**: provides the `Language` and `LocaleAppDescriptor` types.

## Notes
- The form refills on open, not on mount, because the dialog is a single instance that the page reuses. This stops old values leaking into the next add.
- While `saving` is true, the dialog is `persistent`, Cancel is disabled and Save shows a loading state and is disabled. This prevents a double submit from Enter or a second click and prevents closing mid-save.
- Save is never disabled on validity. A button that cannot be pressed explains nothing, so `handleSubmit` shows the error messages instead.
- Field errors appear only when `showFormErrors` is true.
