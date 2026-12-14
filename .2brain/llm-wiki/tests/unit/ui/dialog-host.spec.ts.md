---
source: tests/unit/ui/dialog-host.spec.ts
generated_at: 2026-12-14T09:26:41.673880+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/dialog-host.spec.ts

## Purpose
Vitest unit spec for the `DialogHost` organism. It checks that a confirm request's optional link and note render under the question but outside the element the dialog is described by (`aria-describedby`), and that a request without a link renders neither.

## Key elements
- `router`: a memory-history Vue Router with a single `Audit` route at `/audit`, so the link's `to` can resolve.
- `ask(link?)`: helper that creates a fresh Pinia, mounts `DialogHost` attached to `document.body` with the vuetify, i18n and router plugins, and queues a `confirm` on `useDialogStore()` with message `'Revoke CI key?'` and color `'error'`. It spreads in `link` when given and returns `flushPromises()`. The confirm promise is deliberately never resolved (marked with an eslint-disable comment).
- `beforeEach`: empties `document.body` and awaits `loadLocale('en')`.
- Test `'opens the link in a new tab, with its note, outside the described text'`. It asserts that:
  - `[data-test=app-dialog-link]` has `href` `/audit?audit-credential=sk_a1b2c3d4`, `target=_blank` and `rel=noopener`, and its text is `Recorded actions`.
  - `[data-test=app-dialog-link-note]` has the note text.
  - The element referenced by the dialog's `aria-describedby` contains the question text.
  - That element contains neither the link nor the note text.
- Test `'renders no link or note for a question without one'`: asserts that `app-dialog-message` exists and that the link and note elements are absent.

## Relationships
No graph neighbors are listed. The spec imports these modules directly, but none are graph neighbors:
- `@/ui/organisms/DialogHost.vue`: the component under test.
- `@/ui/dialog.ts`: provides `useDialogStore`, used to queue the question.
- `@/i18n`: provides `i18n` and `loadLocale`.
- `@/ui/vuetify`: the Vuetify plugin instance.

## Notes
- The dialog teleports to `document.body`, so queries go through `document.body` rather than the wrapper.
- Tests look elements up by `data-test` attributes.
- The `aria-describedby` check is an accessibility guard. The link and note are meant to sit outside the text a screen reader reads as the dialog's description.
