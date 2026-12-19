---
source: src/modules/account/tests/reauth-dialog-error-message.spec.ts
source_sha256: b144d308ee234874bbe544c0341013cc92c50aebc19df2421a7201d8d138fad9
context_sha256: 09550ef469e0ff4697f2eda8d2aab01483e856e2ad0c72c1b3dd505acd4005ed
generated_at: 2026-12-19T06:16:19.458233+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/reauth-dialog-error-message.spec.ts

## Purpose
Regression tests for the error message that `ReauthDialog.vue` shows after a failed re-authentication. Previously every failure showed "wrong password", so a network drop or 5xx sent the user to retype a password that was never the problem. Now only a 422 is treated as a wrong password. The API keeps 401 for a dead session, so 401 isn't treated as one. Any other failure shows its own message.

## Key elements
- **`reauthMock`**: a `vi.fn()` that stands in for the reauth store's `reauth`. It is reset in `beforeEach`.
- **`vi.mock('../stores/reauth.ts')`**: replaces the store with `reauthSendRetryAfter`, `reauthMethods` (resolves `['password']`) and `useReauthStore` (returns `reauthMock` and `reauthing: ref(false)`).
- **`vi.mock('vue-i18n')`**: keeps the real module but overrides `useI18n` with an identity `t`. Assertions then check which dictionary key was chosen, not its translated text.
- **`openDialog()`**: creates and activates a fresh Pinia, calls `useReauthPromptStore().requestStepUp()` (rejection swallowed), and mounts `ReauthDialog` with `attachTo: document.body` and the real Vuetify plugin.
- **`passwordInput()`**: queries `[data-test=reauth-dialog-password] input` on `document` and throws if the form hasn't rendered.
- **`submitPassword(password)`**: uses `vi.waitFor` to wait for the input, sets its value, then triggers `submit` on the document's `form`.
- **`rejectsWith(envelope)`**: returns a function that rejects with a plain `{ status, message? }` object, matching the API's reject envelope. It is lazy so the rejection only happens when the dialog calls it.
- **Tests** (`describe('ReauthDialog — a failed attempt')`):
  - a 422 shows `reauth-dialog.error-wrong-password`
  - a 500 shows its own message ("Server exploded") and not the wrong-password key
  - a 401 shows its own message ("Unauthorized") and not the wrong-password key
  - the password field is cleared after a failure, so a retry starts empty

## Relationships
- Mounts and tests `src/modules/account/components/ReauthDialog.vue` directly. It uses the real component, with the reauth store and `vue-i18n`'s `t` mocked.

## Notes
- This file needs a real, unstubbed `VDialog` because Vuetify teleports dialog content to `document.body`. So all queries use `document` rather than `wrapper.find()`.
- It uses an identity `t` so assertions don't depend on the locale, which a stubbed mount with the real locale would not allow.
- `afterEach` runs `document.body.replaceChildren()` so one test's overlay container doesn't leak into the next test's queries.
- The rejection value is a plain object, not an `Error`. The `prefer-promise-reject-errors` lint rule is disabled on that line on purpose.
