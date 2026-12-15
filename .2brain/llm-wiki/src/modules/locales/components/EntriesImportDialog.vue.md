---
source: src/modules/locales/components/EntriesImportDialog.vue
source_sha256: 89320dea1c9e259e64df4214acb2e4d1ae919c62aa686048db200fc7deaf98be
context_sha256: 744d5e743b0cc7bd622c66dfa0720641812442b4ca52fad80a641b8fafd68836
generated_at: 2026-12-14T10:41:59.300229+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/components/EntriesImportDialog.vue

## Purpose
A dialog for importing translation entries from a nested JSON dictionary (the same shape as `src/locales/*.json`). The user pastes JSON or picks a file, chooses a destination app and a merge/replace mode, and sees a live preview of the parsed row count. On confirmed submit, the dialog emits flattened rows to the parent. It never writes anything itself.

## Key elements
- **Props**: `apps` (`LocaleAppDescriptor[]`, the options for the app select), `initialApp` (app preselected on open), `saving` (disables submit while the parent's save is in flight).
- **`v-model`** (`isOpen`): open/closed state via `defineModel`.
- **Emit `import`**: payload `{ mode: 'merge' | 'replace'; app: string; entries: DictionaryRow[] }`.
- **Slot `error`**: rendered above the buttons so the parent can show its own failure (for example a rejected batch or a transport error) after the JSON has parsed cleanly.
- **Local state**: `app`, `mode` (default `merge`), `rawJson`. A watcher on `isOpen` resets all three each time the dialog opens. `app` resets to `initialApp`, else the first app's id, else `''`.
- **`handleFile`**: reads a picked file's text into `rawJson`, so file and paste share one path.
- **`parsed`** (computed): returns `{}` for blank input. Otherwise it parses with `parseJsonSafe` and returns an error if the result is not a non-array object. It then runs `flattenDictionary`, errors if there are no entries, and errors via `findDuplicateKey` on trimmed keys. Otherwise it returns `{ entries }`.
- **`parsedEntries` / `parseError`**: derived from `parsed`. They drive the preview, the error text and the submit state.
- **`modeOptions`**: the radio labels, from the `entries-import.mode-*` i18n keys.
- **`handleImport`**: does nothing if there are no parsed entries. Otherwise it asks `useDialogStore().confirm` with a per-mode message (`entries-import.confirm-merge` or `-replace`, passed `app` and `count`) in the `error` colour. It emits `import` only if the user accepts.

## Relationships
- **`src/modules/locales/dictionaries.ts`**: supplies `flattenDictionary`, `findDuplicateKey` and the `DictionaryRow` type used for parsing and emitting.
- **`src/modules/locales/views/LocaleEntries.vue`**: the parent. It supplies `apps`, `initialApp` and `saving`, handles the `import` event, and fills the `error` slot.
- **`src/modules/locales/tests/entries-import-dialog.spec.ts`**: tests this component. The template exposes `data-test` hooks such as `import-file`, `import-json`, `import-error`, `import-app`, `import-mode`, `import-preview` and `import-submit`.
- **`src/modules/locales/index.ts`**: a module neighbor in the graph. This file does not reference it directly.
- **Shared UI and infra**: this file also uses `DialogShell`, `useDialogStore`, `parseJsonSafe` from `safe-storage`, and `useI18n`. These are not graph neighbors.

## Notes
- It deliberately does not use `useStructureFormValidation`, unlike the neighboring form dialogs. The useful result is the parsed rows, not per-field errors.
- The duplicate-key check exists because the API takes a key-to-text map. A key like `"a.b"` beside `{ a: { b } }` would silently keep only one text.
- Replace mode deletes whatever is not sent, and the radio label says so. Nothing guards the import with `If-Match`, so the confirm warning is the only protection against overwriting a colleague's recent edits.
- Submit is disabled when nothing parsed or while `saving`. The file picker and the textarea both point `aria-describedby` at the single parse-error paragraph.
