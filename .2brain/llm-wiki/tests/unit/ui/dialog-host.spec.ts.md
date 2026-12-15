---
source: tests/unit/ui/dialog-host.spec.ts
generated_at: 2026-12-14T12:42:50.932043+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/dialog-host.spec.ts

## Purpose
Unit spec for the `DialogHost` organism. It checks that a confirm request's optional link and note render under the question but outside the element the dialog's `aria-describedby` points to. It also checks that a request without a link renders neither.

## Key elements
- `router`: a memory-history Vue Router with a single `/audit` route named `Audit`, so the link's `to` can resolve.
- `ask(link?)`: a helper that:
  - creates and activates a fresh Pinia.
  - mounts `DialogHost` attached to `document.body`, with the Vuetify, i18n and router plugins.
  - queues one `useDialogStore().confirm({ message: 'Revoke CI key?', color: 'error', link? })`.
  - returns `flushPromises()`. The confirm promise is deliberately never answered.
- `beforeEach`: empties `document.body` and awaits `loadLocale('en')`.
- Test "opens the link in a new tab, with its note, outside the described text": checks the following.
  - `[data-test=app-dialog-link]` has `href` `/audit?audit-credential=sk_a1b2c3d4`, `target="_blank"` and `rel="noopener"`, and its text is "Recorded actions".
  - `[data-test=app-dialog-link-note]` contains the note text.
  - The element referenced by the dialog's `aria-describedby` contains the question, does not contain the link, and does not contain the note text.
- Test "renders no link or note for a question without one": checks that `app-dialog-message` exists and that `app-dialog-link` and `app-dialog-link-note` are absent.

## Relationships
- It has no graph neighbors. It is a standalone spec that exercises the `DialogHost` component and the dialog store through their imports (`@/ui/organisms/DialogHost.vue`, `@/ui/dialog.ts`), plus the `@/i18n` and `@/ui/vuetify` setup, and the `@vue/test-utils`, `pinia`, `vue-router` and `vitest` libraries.

## Notes
- The dialog teleports to `document.body`, so assertions query `document.body` rather than the wrapper.
- `document.body` is cleared before each test, because the mounted wrappers are never unmounted.
- A `no-floating-promises` ESLint disable covers the unanswered `confirm()` call.
