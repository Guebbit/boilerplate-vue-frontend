---
source: tests/unit/ui/dialog-host.spec.ts
generated_at: 2026-12-15T05:40:49.167181+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/dialog-host.spec.ts

## Purpose
Unit spec for the `DialogHost` organism. It checks that a confirm request's optional link and note render under the question, outside the element the dialog's `aria-describedby` points to. It also checks that a request without a link renders neither.

## Key elements
- `router`: a memory-history Vue Router with a single `/audit` route named `Audit`. The link under test needs it to resolve.
- `ask(link?)`: a test helper.
  - It creates a fresh Pinia and mounts `DialogHost` with the vuetify, i18n and router plugins. It attaches to `document.body` because the dialog teleports there.
  - It queues one `useDialogStore().confirm({ message: 'Revoke CI key?', color: 'error', ... })`, adding `link` when one is passed.
  - It returns `flushPromises()`. The confirm promise is deliberately never answered.
- `beforeEach`: empties `document.body` and awaits `loadLocale('en')`.
- Test `opens the link in a new tab, with its note, outside the described text`:
  - **Link:** `[data-test=app-dialog-link]` has `href` `/audit?audit-credential=sk_a1b2c3d4`, `target="_blank"`, `rel="noopener"`, and the text "Recorded actions".
  - **Note:** `[data-test=app-dialog-link-note]` holds the note text.
  - **Described element:** the element referenced by the dialog's `aria-describedby` (`[data-test=app-dialog]`) contains the question text. It does not contain the link or the note text.
- Test `renders no link or note for a question without one`: `app-dialog-message` is present, and `app-dialog-link` and `app-dialog-link-note` are absent.

## Relationships
- The dependency graph lists no neighbors for this file, so there are no tracked interactions with other files.
- Its imports (`DialogHost.vue`, the dialog store, `@/i18n`, `@/ui/vuetify`) are the component under test and its setup, not graph neighbors.

## Notes
- The dialog teleports to `document.body`, so assertions query `document.body` rather than the wrapper.
- The `@typescript-eslint/no-floating-promises` rule is disabled on the `confirm` call, since the spec never resolves the answer.
- Each `ask` call mounts a new host without unmounting the previous one. Isolation relies on clearing `document.body` in `beforeEach`.
