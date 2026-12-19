---
source: tests/unit/ui/dialog-host.spec.ts
generated_at: 2026-12-19T04:48:15.686059+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/dialog-host.spec.ts

## Purpose
Unit spec for `DialogHost`. It checks that a confirm request carrying a `link` renders the link and its note beneath the question, outside the text the dialog's `aria-describedby` points to. It also checks that a request without a link renders neither.

## Key elements
- `router`: an in-memory Vue Router with one route, `/audit` (named `Audit`), so the link's `to` resolves.
- `ask(link?)`: a helper that does the following:
  - Creates and activates a fresh Pinia.
  - Mounts `DialogHost` attached to `document.body`, with the vuetify, i18n and router plugins. The dialog teleports to `document.body`.
  - Queues one `confirm` through `useDialogStore()` with the message `'Revoke CI key?'` and `color: 'error'`, adding `link` when one is given.
  - Returns `flushPromises()`. The confirm promise is never resolved. A lint-disable comment notes this.
- `beforeEach`: empties `document.body` and awaits `loadLocale('en')`.
- Test `describe('DialogHost link')`:
  - **Link case:** the `[data-test=app-dialog-link]` element has these properties:
    - `href` is `/audit?audit-credential=sk_a1b2c3d4`.
    - `target` is `_blank`.
    - `rel` is `noopener`.
    - Its text is `Recorded actions`.

    `[data-test=app-dialog-link-note]` shows the note text. The element that `[data-test=app-dialog]`'s `aria-describedby` points to contains the question text. It does not contain the link or the note text.
  - **No-link case:** `app-dialog-message` is present, and neither `app-dialog-link` nor `app-dialog-link-note` exists.

## Relationships
- The dependency graph lists no neighbors for this file.
- Its imports (`@/ui/organisms/DialogHost.vue`, `@/ui/dialog.ts`, `@/i18n`, `@/ui/vuetify`) are not graph neighbors.

## Notes
- Assertions query `document.body` directly rather than the wrapper, because the dialog is teleported.
- The `aria-describedby` target is looked up with `[id="..."]`, and the test handles a missing attribute by treating the described element as `null`.
