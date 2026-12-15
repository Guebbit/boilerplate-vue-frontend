---
source: src/modules/account/composables/use-password-breach-check.ts
source_sha256: 7ce9634339bad252fdb316f945e7053d243255e703176d381db87e1f4dc1cdab
context_sha256: 988fbce463b2a78271d49b53aaefdd7522a8e982ec9b8992705cd1f940fe56b8
generated_at: 2026-12-14T10:11:50.443570+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/composables/use-password-breach-check.ts

## Purpose
A Vue composable that wraps the `POST /account/password/check` endpoint with debouncing, so a candidate password can be checked against known breaches as the user types. The result is advisory only and never gates submission. The four password-SET paths still enforce the real check server-side.

## Key elements
- **`usePasswordBreachCheck(delayMs = 500)`**: the sole export. It returns `{ breached, checking, check }`.
- **`breached`** (ref): true if the last checked password matched a known-breached one. It is for display only.
- **`checking`** (ref): true while a request is in flight, so callers can show a spinner.
- **`check(password)`**: called on every input event. A non-empty value queues the debounced send. An empty value cancels any pending send and resets `breached` and `checking` to `false`.
- **Debounced `send`**: lodash `debounce`, trailing edge only, so a burst of keystrokes produces one call to `checkPasswordBreached({ password })` from `@api`.
- **`requestId` counter**: only the latest request may update `breached` or `checking`. This stops a slow, older response from overwriting a newer verdict.
- **`onScopeDispose`**: cancels any pending debounced call when the owning scope is torn down.

## Relationships
- Used by `src/modules/account/views/Signup.vue`, `src/modules/account/components/ProfilePasswordChange.vue` and `src/modules/account/views/PasswordResetConfirm.vue`, the three forms that ask for a brand-new password.
- Covered by `src/modules/account/tests/use-password-breach-check.spec.ts`.
- Linked to `src/modules/account/index.ts` in the dependency graph.
- Depends on `checkPasswordBreached` from `@api`, `debounce` from `lodash-es`, and `ref` and `onScopeDispose` from `vue`.

## Notes
- **Request failures:** a failed request sets `breached` to `false`, so the check fails open and never alarms or blocks the user.
- **Rate limit:** the 500 ms default delay is chosen to stay under the endpoint's budget of roughly 20 requests per window per caller.
- **Disposal:** the `onScopeDispose` cleanup prevents the typed password from being POSTed after the user leaves the form within the delay window.
- **In-flight requests:** a request already sent is not aborted. It is only ignored if a newer request has superseded it.
