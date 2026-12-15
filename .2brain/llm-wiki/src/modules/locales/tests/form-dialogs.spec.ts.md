---
source: src/modules/locales/tests/form-dialogs.spec.ts
source_sha256: 11de7c1c904f0cf213540f96ec953987c376bf6d737c1ec29a9c35305d3e2cf0
context_sha256: 438efe12ab43bc0a65958a707fd728f00bfb3bc9152d6444a03895d05f077ad2
generated_at: 2026-12-14T10:47:09.257726+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/form-dialogs.spec.ts

## Purpose
Unit tests for the two locale form dialogs, `EntryFormDialog` and `LanguageFormDialog`, in cases where the parent component owns the write. They check that the submit button is disabled while the parent is saving, so a second click or Enter can't send the write twice. They also check that a server refusal naming a field is shown on that field through the dialog's exposed `applyServerErrors`.

## Key elements
- `wireModulesIntoCore()`: called once at module load to set up the module wiring the components need.
- `DUPLICATE_KEY`: a 422 problem built with `aProblem`. It holds one `VALIDATION_ERROR` ("Key already exists") whose `field` is `key`.
- `GLOBAL`: shared mount options with the real Vuetify and i18n plugins. `VDialog` is stubbed as a plain `<div><slot /></div>`, so content renders whether or not the dialog is open.
- `beforeEach`: sets a fresh Pinia and loads the `en` locale.
- `mountEntryDialog(saving)`: mounts `EntryFormDialog` open, with a single backend app (`demo-be`, `LocaleAppKind.backend`).
- `EntryFormDialog` tests:
  - `[data-test=entry-save]` is disabled when `saving` is true.
  - It is enabled when `saving` is false.
  - `applyServerErrors(DUPLICATE_KEY)` returns `true`, and after `nextTick` `[data-test=entry-key]` contains "Key already exists".
- `LanguageFormDialog` tests:
  - `[data-test=language-save]` is disabled while `saving` is true.
  - `[data-test=language-active]` (the active switch) exists when creating a language but not when editing an existing one (`es`, Spanish).

## Relationships
- Mounts `EntryFormDialog.vue` and `LanguageFormDialog.vue`, and drives them through their props and the `data-test` selectors listed above.
- `tests/support/stub.ts`: `asStub` is used to type the mounted component instance as exposing `applyServerErrors`.
- `tests/support/unit/fixtures.ts`: `aProblem` builds the server-refusal fixture.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore` is called at import time.
- Also uses the app's `i18n`/`loadLocale`, `vuetify`, and `LocaleAppKind` from `@api`.

## Notes
- The active-switch test reflects that `active` is no longer in the PUT/PATCH bodies. A new language picks its initial state, and an existing one is switched by its own buttons on the board.
- `applyServerErrors` is tested on `EntryFormDialog` only. `LanguageFormDialog` has no equivalent test here.
- The disabled checks read the `disabled` attribute on the `data-test` element.
