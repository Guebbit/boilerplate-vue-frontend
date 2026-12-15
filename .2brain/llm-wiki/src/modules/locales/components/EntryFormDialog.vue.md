---
source: src/modules/locales/components/EntryFormDialog.vue
source_sha256: 5b5c7de4ca35e91a9b7b6988d3c438120d66f32fd8f2c53665c0829f9ba22303
context_sha256: c853b352bb72f7ff745bacabcac48d5101af5ba5a43474590219fdf9d1bf9315
generated_at: 2026-12-14T10:42:16.294302+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/components/EntryFormDialog.vue

## Purpose
A dialog for adding a single locale entry (app, key, value). It holds a schema-validated form, resets its fields each time it opens, and emits the validated fields upward via `save`. It does no store access for saving and no error handling of its own. Only adding is supported: a stored entry's key is immutable and its value is edited inline in the table, so existing rows never come back through this dialog.

## Key elements
- **Props**: `apps` (`LocaleAppDescriptor[]`, populates the app select), `initialApp` (optional preselected app), `saving` (optional; disables and shows loading on the submit button while the parent's save is in flight).
- **`v-model`** (`defineModel<boolean>`): open state, required.
- **Emit `save`**: payload `{ app, key, value }`.
- **`useStructureFormValidation`** (from `@guebbit/vue-toolkit`): supplies `form`, `formErrors`, `showFormErrors`, `handleSubmit`, `setForm` and `applyServerErrors`. It validates against `localesEntrySchema`, revalidates when the i18n `locale` changes, and on invalid submit shows a `generic.fix-errors` toast through `useNotificationsStore().addMessage`.
- **`defaultApp`**: `initialApp`, else the first app in `apps`, else `''`.
- **`watch(isOpen)`**: on each open, calls `setForm` with `defaultApp`, an empty key and an empty value.
- **`appOptions`**: maps `apps` to `{ value: id, title: "label (id)" }`.
- **`handleSave`**: runs `handleSubmit` and emits `save` when validation passes.
- **`defineExpose({ applyServerErrors })`**: lets the parent attach a server-side refusal (e.g. a duplicate key) to a form field. The parent blocks the dialog only when this returns false.
- **Slot `error`**: rendered above the buttons so the parent can show its own inline error alert when its save fails.
- **Template**: `DialogShell` at `DIALOG_MAX_WIDTH.wide`, containing a `v-select` (app), a `v-text-field` (key, monospace, with a hint) and a `v-textarea` (value). Field errors go through `fieldErrorProps` and appear only when `showFormErrors` is set. Cancel and Save buttons are included. Test hooks: `data-test` values `entry-form`, `entry-app`, `entry-key`, `entry-value` and `entry-save`.

## Relationships
- **`src/modules/locales/schemas.ts`**: provides `localesEntrySchema`, the validation schema.
- **`src/modules/locales/views/LocaleEntries.vue`**: the presumed parent. The comments describe a page that reuses a single instance, has an app filter, and performs the save. Check that view for the exact wiring.
- **`src/modules/locales/tests/form-dialogs.spec.ts`**: tests for this dialog.
- **`src/modules/locales/index.ts`** and **`tests/cross-cutting/module-map.spec.ts`**: module-level neighbors. The file content shows no direct interaction with them.
- **`DialogShell`** (`@/ui/organisms`), **`DIALOG_MAX_WIDTH`** and **`fieldErrorProps`** (`@/ui/vuetify`): shared UI building blocks.
- **`scripts/lighthouse/evaluate.ts`** and **`src/modules/account/views/TwoFactorChallenge.vue`**: appear as graph neighbors, but the file content shows no direct interaction.

## Notes
- The submit button is deliberately never disabled on form validity. `handleSubmit` surfaces the error messages instead. It is disabled only while `saving`.
- The form is refilled on open rather than on mount because the dialog is a single reused instance. Otherwise earlier values would leak into the next add.
- The `error` slot and `applyServerErrors` exist because the parent's save can fail after local validation has passed.
