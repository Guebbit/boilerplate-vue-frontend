---
source: tests/unit/ui/dialog-host.spec.ts
source_sha256: 48b6eaf44260b02a52085bb49f3e260fc943a040e8cc6323c5d7563970684296
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:46:46.861931+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/dialog-host.spec.ts

## Purpose
Unit spec for the `DialogHost` component. It checks that a confirm request's optional link and note render under the question, outside the text the dialog is described by (`aria-describedby`), and that a request without a link renders neither.

## Key elements
- `router`: a memory-history Vue Router with a single `Audit` route at `/audit`, so the link's `to` can resolve to an href.
- `ask(link?)`: helper that sets a fresh Pinia, mounts `DialogHost` with the Vuetify, i18n and router plugins (`attachTo: document.body`), and queues a `useDialogStore().confirm({ message: 'Revoke CI key?', color: 'error', link? })`. It returns `flushPromises()`. The confirm's promise is deliberately left unanswered.
- `beforeEach`: empties `document.body` and awaits `loadLocale('en')`.
- Test "opens the link in a new tab…":
  - The `[data-test=app-dialog-link]` element has `href` `/audit?audit-credential=sk_a1b2c3d4`, `target="_blank"`, `rel="noopener"` and the label text.
  - The `[data-test=app-dialog-link-note]` element has the note text.
  - The element that `aria-describedby` on `[data-test=app-dialog]` points to contains the question. It does not contain the link or the note text.
- Test "renders no link or note…": with no link, `app-dialog-message` exists, and `app-dialog-link` and `app-dialog-link-note` are absent.

## Relationships
- The graph lists no neighbors, so this file has no tracked dependency-graph relationships.
- It imports `DialogHost`, `useDialogStore`, `@/ui/vuetify` and `@/i18n` (`i18n`, `loadLocale`) from the app, but none of these are graph neighbors.

## Notes
- The dialog teleports to `document.body`, so assertions query `document.body` rather than the wrapper.
- The `ask` helper disables `no-floating-promises` because the confirm is never answered.
