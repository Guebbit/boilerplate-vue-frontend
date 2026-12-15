---
source: src/modules/locales/tests/entries-import-dialog.spec.ts
source_sha256: 2dc937974904e2d4ce1e512270f0b82e2c910921e7a1543fb0101d44e50f9344
context_sha256: d67eee0e3c67d6be2b0ea2c92b54c7e50c0d664e77a39aeb864cbe79f7eed709
generated_at: 2026-12-14T10:46:56.250685+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/entries-import-dialog.spec.ts

## Purpose
Vitest spec for `EntriesImportDialog.vue`. It checks the dialog's confirmation gate: a form submit must not emit `import` until the user accepts a confirmation prompt, and invalid input must show an error instead of emitting. The gate lives in the component's own script, so Vuetify's `v-dialog` is stubbed to render its content regardless of open state.

## Key elements
- `APP` — a `LocaleAppDescriptor` (`demo-be`, a backend app) passed to the dialog as the only entry in `apps`.
- `VALID_JSON` — a well-formed payload, `{ generic: { 'error-internal': 'Oops' } }`.
- `mountDialog()` — mounts the component with `modelValue: false`, then sets it to `true`. This mirrors a real open and triggers the component's `watch(isOpen, ...)`, which resets `mode` to `merge` and `app` to its default. Uses the `vuetify` and `i18n` plugins and a `VDialog` stub of `<div><slot /></div>`.
- `fillForm(wrapper, mode)` — types `VALID_JSON` into `[data-test=import-json] textarea` and selects the `merge` or `replace` radio.
- `beforeEach` — installs a fresh Pinia and loads the `en` locale.
- Test groups:
  - **Replace-mode import:** submitting opens a confirmation. Answering `false` emits nothing. Answering `true` emits one `import` event whose payload matches `{ mode: 'replace', app: 'demo-be' }`.
  - **Duplicate-key dictionary:** `{ 'a.b': 'x', a: { b: 'y' } }` collides once flattened. The rendered text contains `a.b` and nothing is emitted.
  - **Merge-mode import:** submitting queues one confirmation whose message contains "colleague's recent edits". Accepting emits `import` with `mode: 'merge'`. Dismissing emits nothing.

## Relationships
- `src/modules/locales/components/EntriesImportDialog.vue` — the component under test. The spec drives its form, its `import` emit, and its confirmation flow.
- `tests/support/unit/wire-modules.ts` — `wireModulesIntoCore()` is called once at module load, before any test runs.
- `tests/support/unit/mounted-vm.ts` — `nextRenderTick(wrapper)` is used to wait for renders after the dialog store is answered.

## Notes
- The dialog store is the real one, not mocked. Calling its `answer()` stands in for the user's accept/decline, and the file's header comment ties this to a contract pinned by another spec.
- After an accepted confirmation, the tests call `nextRenderTick` twice. One tick lands between `confirm()` resolving and `handleImport`'s own `.then()` that emits, not after both.
- The replace-mode tests insert an extra `Promise.resolve()` hop before calling `answer(...)`. The merge-mode tests answer straight after submit, and the first one asserts the queued prompt synchronously.
- Tests are written as promise chains that return the promise to Vitest, not with `async`/`await`.
