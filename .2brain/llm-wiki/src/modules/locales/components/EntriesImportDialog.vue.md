---
source: src/modules/locales/components/EntriesImportDialog.vue
source_sha256: feccf16b3929e72defbe7c38654376cdb160299b4b750c8f578a7ac3663080bb
context_sha256: 744d5e743b0cc7bd622c66dfa0720641812442b4ca52fad80a641b8fafd68836
generated_at: 2026-12-29T06:03:07.802950+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/components/EntriesImportDialog.vue

## Purpose
A dialog for importing translation entries. The user pastes JSON or picks a `.json` file, chooses a destination app and a merge or replace mode, and sees a live preview. On confirmation the dialog emits the flattened rows to its parent. It writes nothing itself. It accepts the same nested shape as the bundled `src/locales/*.json` files, so a translator can round-trip one.

## Key elements
- **Props**: `apps` (`LocaleAppDescriptor[]`, the options for the select), `initialApp` (preselected app) and `saving` (in-flight flag).
  - While `saving` is true, the dialog is `persistent` so it cannot be closed.
  - The submit is meant to be disabled meanwhile. The submit button is not in the visible part of the file.
- **`v-model`** (`defineModel<boolean>`): controls whether the dialog is open.
- **Emit `import`**: `{ mode: 'merge' | 'replace'; app; entries: DictionaryRow[] }`.
- **Slot `error`**: rendered above the buttons. The parent puts its `InlineErrorAlert` here for failures after a clean parse, such as a rejected batch or a transport error.
- **Local state**: `app`, `mode` (default `merge`) and `rawJson`. A `watch` on `isOpen` resets all three each time the dialog opens. `app` resets to `initialApp`, then the first app's id, then `''`.
- **`handleFile`**: reads the picked file's text into `rawJson`, so file and paste share one path.
- **`parsed`** (computed): the pure parse step.
  - Blank text gives `{}`.
  - A non-object, `null` or array gives a parse error.
  - Otherwise it calls `flattenDictionary` and drops rows whose value is `''`.
  - It counts left-out values with `countValues`, which are the leaves that did not become rows.
  - No rows gives either a "left out" error or an "empty" error.
  - Duplicate trimmed keys, found with `findDuplicateKey`, give a duplicate error.
  - Otherwise it returns `{ entries, leftOut }`.
- **`parsedEntries`, `parseError`, `previewText`**: derived views of `parsed`. `previewText` reports the count, plus the left-out count when there is one.
- **`leftOutDeletion`**: a warning shown only in `replace` mode when values were left out, since replace also deletes those keys.
- **`modeOptions`**: the two radio options, with labels worded after the API contract.
- **`handleImport`**: does nothing without parsed entries. Otherwise it opens `useDialogStore().confirm` with a per-mode message (`entries-import.confirm-merge` or `-replace`) in the `error` color, with `leftOutDeletion` appended when it applies. It emits `import` only if the user accepts.
- **Template**: a `DialogShell` at `DIALOG_MAX_WIDTH.wide` holding a `v-file-input`, a `v-textarea`, an app `v-select` and a mode `v-radio-group`. It also shows the parse error, the preview line and the `error` slot. Test hooks are `data-test` attributes such as `entries-import`, `import-file`, `import-json`, `import-error`, `import-app`, `import-mode` and `import-preview`.

## Relationships
- **`../dictionaries`**: supplies `flattenDictionary`, `findDuplicateKey` and the `DictionaryRow` type used for parsing and the emitted payload.
- **`views/LocaleEntries.vue`**: the consumer. It supplies the apps and the `saving` state, handles the `import` event and fills the `error` slot.
- **`tests/entries-import-dialog.spec.ts`**: tests this component. It likely relies on the `data-test` hooks.
- **`../index.ts`**: the module's entry point and a graph neighbor. The visible part of this file shows no direct interaction with it.
- **External dependencies**:
  - `DialogShell` and `DIALOG_MAX_WIDTH`
  - `useDialogStore` from `@/ui/dialog.ts`
  - `parseJsonSafe` from `@/infrastructure/utils/safe-storage.ts`
  - `vue-i18n`
  - the `TranslationDictionaries` and `LocaleAppDescriptor` types

## Notes
- It deliberately does not use `useStructureFormValidation`, unlike the neighboring form dialogs. The useful output is the parsed rows, not per-field errors.
- Empty-string values are dropped here, not in `flattenDictionary`, because a value typed on the page can be empty.
- The confirmation is the only guard before the import. The code comment says no `If-Match` protects it, so a replace can overwrite a colleague's recent edits.
- The file input and the textarea both reference the parse error through `aria-describedby` and `aria-invalid`, which share one `useId` id.
- `t` is called with a third argument (the count) for pluralization in several messages.
