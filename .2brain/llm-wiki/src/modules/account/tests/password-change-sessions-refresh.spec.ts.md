---
source: src/modules/account/tests/password-change-sessions-refresh.spec.ts
source_sha256: fd830d4e2dfd5438adacbdfe1a34e6a88bb93df9f1fd03ba7fcdeb544ebc82ad
context_sha256: 5592be18df8cd244023da0a4ef961b820e115badb585fb2d75d0cd07ddda36a4
generated_at: 2026-12-14T10:24:00.562112+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/password-change-sessions-refresh.spec.ts

## Purpose
Vitest spec for the `ProfilePasswordChange` form. It checks that a successful password change refetches the device-sessions list, because the backend revokes all other sessions on a live password change. It also checks that the form resets and stays silent when the signed-in person changes mid-use, for example through another tab's `login` broadcast.

## Key elements
- `changePassword` / `fetchSessions`: `vi.fn` stubs. They stand in for the profile store's `changePassword` action and the sessions store's `fetchSessions`. Both stores are replaced with `vi.mock` (`src/modules/account/stores/profile.ts` and `src/modules/account/stores/sessions.ts`).
- `mountForm()`: mounts `ProfilePasswordChange` attached to `document.body`, with a real Pinia, the app's Vuetify and the app's i18n. Attaching to the body makes focus real, so the tests can read `document.activeElement`.
- `submitValidChange()`: opens the form, fills the current, new and confirm password fields, submits, and then flushes.
- `flushAll()`: a `setTimeout(0)` tick that lets the debounced breach check and the submit chain finish.
- `describe('a successful password change')`: asserts that `changePassword` is called with the three passwords and that `fetchSessions` is called once.
- `describe('the person changes while the form is in use')`: uses viewers `A` and `B`, switched with `useSessionStore().setViewer`. Helpers are `openAsA` and `switchToB`. Cases:
  - The form is emptied and closed (`aria-expanded` is `false`).
  - Focus moves to the toggle only if it was inside the form, and is left alone otherwise.
  - A's validation errors are not shown when B opens the form.
  - A's server error is not shown when B opens the form.
  - A's change being rejected with `REAUTH_VIEWER_CHANGED` after the switch shows B nothing.
  - A's change resolving after the switch gives B no success toast and no sessions refetch. The check is that `useNotificationsStore().history` is empty and `fetchSessions` was not called.

## Relationships
- `src/modules/account/components/ProfilePasswordChange.vue`: the component under test. The spec drives it through its `data-test` hooks (`toggle-change-password`, `current-password`, `new-password`, `new-password-confirm`, `password-change-error`).
- `tests/unit/scripts/e2e/cypress-spec-globs.spec.ts`: this file only shares a graph link with it. Nothing in the content shows any interaction.

## Notes
- Wrappers are unmounted by the shared setup (`enableAutoUnmount`). `afterEach` only clears DOM that a case added by hand, using `document.body.replaceChildren()`.
- Several cases call `loadLocale('en')`, directly or through `openAsA`. Mismatch errors are asserted by their i18n key (`users-form.password-dont-match`).
- The late-resolution and late-rejection cases use `Promise.withResolvers` to hold A's request open across the viewer switch.
