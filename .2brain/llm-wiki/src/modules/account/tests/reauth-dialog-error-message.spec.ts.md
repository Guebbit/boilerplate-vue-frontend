---
source: src/modules/account/tests/reauth-dialog-error-message.spec.ts
generated_at: 2026-12-14T10:27:55.417574+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/reauth-dialog-error-message.spec.ts

## Purpose
Vitest spec pinning one branch of `src/modules/account/components/ReauthDialog.vue`: which error message is shown when re-authentication fails. Only a 422 is treated as a wrong password (401 means the session is dead). Any other failure shows its own message, so a network drop or 5xx no longer sends the user to retype a correct password. It is kept separate from the general dialog spec because it needs a real (unstubbed) `VDialog` and an identity `t`, which don't fit that spec's stubbed mount and real locale.

## Key elements
- `reauthMock` — `vi.fn()` standing in for the reauth store's `reauth`; reset in `beforeEach`.
- `vi.mock('../stores/reauth.ts')` — replaces the store module (`src/modules/account/stores/reauth.ts`) with `reauthSendRetryAfter`, `reauthMethods` (resolves `['password']`) and `useReauthStore` (returns `reauthMock` and `reauthing: ref(false)`).
- `vi.mock('vue-i18n')` — keeps the real module but overrides `useI18n` with an identity `t`, so assertions check the dictionary key rather than translated text.
- `openDialog()` — creates and activates a fresh Pinia, calls `useReauthPromptStore().requestStepUp()` (rejection swallowed), and mounts `ReauthDialog` with `attachTo: document.body` plus the Pinia and Vuetify plugins.
- `passwordInput()` — returns the `[data-test=reauth-dialog-password] input` element from `document`. Throws if the form hasn't rendered yet.
- `submitPassword(password)` — waits for the input via `vi.waitFor`, sets its value, then triggers `submit` on the `form`.
- `rejectsWith(envelope)` — returns a function that rejects with a plain `{ status, message? }` object, mimicking the API's reject envelope (not an `Error`).
- `afterEach` — `document.body.replaceChildren()` clears Vuetify's overlay container between tests.
- Test cases:
  - A 422 shows `reauth-dialog.error-wrong-password`.
  - A 500 with a message shows that message, not the wrong-password key.
  - A 401 shows its own message, not the wrong-password key.
  - The password field is empty after a failed attempt.

## Relationships
- Mounts `src/modules/account/components/ReauthDialog.vue`, the component under test, and asserts on the text it renders into `document.body`.

## Notes
- `v-dialog` teleports its content to `<body>`, so `wrapper.find()` can't see it. All queries read `document` directly.
- Dialog content mounts a tick after `mount()`, so the tests rely on `vi.waitFor`.
- The clear-field test checks `error-wrong-password` as a substring, so it matches the full key.
- Each test returns its promise chain rather than using `async`/`await`.
