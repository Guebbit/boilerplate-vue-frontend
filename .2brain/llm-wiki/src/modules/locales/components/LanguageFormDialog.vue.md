---
source: src/modules/locales/components/LanguageFormDialog.vue
source_sha256: 977f19732de9578201843c09f0f64489ce476a629eada680e624404e4f0ccd0b
context_sha256: 20e85d4cf909d03c0ed182a242c5919c508c8354aa08a43198fc1369b78edbbd
generated_at: 2026-12-29T06:03:28.768979+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/components/LanguageFormDialog.vue

## Purpose
A dialog that creates or edits a single language. The form is schema-validated through `useStructureFormValidation`. It picks the create or edit schema depending on whether a `language` prop was passed. The form resets each time the dialog opens, and the dialog emits the saved fields to its parent. The parent owns open state and the actual save.

## Key elements
- **Props**
  - `language?`: the language to edit. If it's absent, the dialog creates one.
  - `saving?`: the parent's save is in flight. This disables submit and cancel and makes the dialog `persistent`.
  - `reading?`: the submit has to wait. The language is still being read, or it changed and is waiting for "Reload latest". It disables only submit.
- **`v-model`** (`isOpen`, via `defineModel`): the dialog's open state.
- **Emit `save`**: sends `{ tag, name, nativeName, direction, active }`. `tag` only matters on create.
- **`isEdit`**: computed from `props.language !== undefined`. It selects the schema, disables the tag field, and hides the active switch.
- **Form setup**: `useStructureFormValidation` with defaults `{ tag: '', name: '', nativeName: '', direction: 'ltr', active: true }`.
  - The schema switches between `localesLanguageEditSchema` and `localesLanguageSchema`.
  - `revalidateOn: locale`.
  - `onInvalid` shows a `generic.fix-errors` toast.
- **`watch(isOpen)`**: on open, calls `setForm` from the `language` prop, or from defaults on create.
- **`directionOptions`**: the `ltr` and `rtl` options for the select, with translated titles.
- **`handleSave`**: runs `handleSubmit` and emits `save` with the validated fields.
- **`defineExpose({ applyServerErrors })`**: lets the parent put a server refusal on a named field. The parent blocks the dialog only when this returns false.
- **Slot `error`**: rendered above the buttons. The parent puts its `InlineErrorAlert` here.
- **Template**: `DialogShell` with `DIALOG_MAX_WIDTH.form`, and a `v-card` (`data-test="language-form"`).
  - Fields: tag, name, native name, direction, and an active switch (create only).
  - Buttons: cancel and save.
  - Other `data-test` hooks: `language-tag`, `language-name`, `language-native-name`, `language-active`, `language-cancel`, `language-save`.

## Relationships
- **`../schemas.ts`**: supplies `localesLanguageSchema` for create and `localesLanguageEditSchema` for edit.
- **`LocalesList.vue`**: uses the dialog for its row edit.
- **`LocalesDictionary.vue`**: uses the dialog for its add flow.
  - Both parents fill the `error` slot with their own save state.
- **`DialogShell`, `DIALOG_MAX_WIDTH`, `fieldErrorProps`** (from `@/ui`): provide the dialog wrapper, its width and the field error display.
- **`@guebbit/vue-toolkit`**: provides `useStructureFormValidation` and `useNotificationsStore`.
- **Tests**: `form-dialogs.spec.ts`, `languages-list-actions.spec.ts` and `locales-dictionary-view.spec.ts` sit next to this module and are its graph neighbors.
- **`index.ts`**: a graph neighbor in the same module.
- **`TwoFactorChallenge.vue`**: also a graph neighbor. Nothing in this file shows a direct interaction with it.

## Notes
- The tag is shown disabled on edit, not hidden. Every entry references the tag, so the API keeps it immutable.
- Two separate schemas are used instead of one with a conditional tag rule, so each rule stays readable.
- The form resets on every open, not on mount, because the page reuses a single dialog instance. Values from an earlier open must not leak into a new create.
- The save button is never disabled on validity. `handleSubmit` shows the messages instead, because a button that can't be pressed explains nothing.
- The active switch appears only on create. An existing language is toggled by its own activate and deactivate buttons on the board.
- The dialog has no error handling of its own. The parent's save can fail after local validation passes, for example on a duplicate tag or a transport failure.
