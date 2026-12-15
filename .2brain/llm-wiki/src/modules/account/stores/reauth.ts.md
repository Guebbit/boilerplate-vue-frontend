---
source: src/modules/account/stores/reauth.ts
source_sha256: 25d5bb236a31cd6a7cc1c8b9f9238fb4f18b307d1463a584ee1f304ee49a8349
context_sha256: 3bde8ce399236f90ad351c178c70da3e702bcb6a8b3f6759d7559aef92c650a4
generated_at: 2026-12-14T10:15:48.612934+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/reauth.ts

## Purpose
Implements the "step-up re-proof" flow: the store and helper calls behind the re-authentication prompt. It holds the dialog's own loading state and its single write (re-proving identity), and renews the session by delegating to the credential store. The shell renders the prompt on every page via the `app-dialogs` slot.

## Key elements
- `reauthSendRetryAfter(error)`: reads the remaining wait in seconds from a 429 rejection of `sendReauthCode()` (via `getRetryAfter` with `ERROR_CODES.TWO_FACTOR_RESEND_TOO_SOON`). It returns `undefined` for any other error.
- `reauthMethods()`: stateless call that returns the `ReauthMethod[]` the server says this account can use, in the order to offer them. The list is empty if the account has no password and mail can't be delivered.
- `sendReauthCode()`: stateless call that mails a step-up code over the `'email'` channel. Only an account with no password may ask. It resolves to the server's resend cooldown in seconds.
- `useReauthStore` (Pinia store `'reauth'`):
  - `reauthing`: ref that is true while a re-proof is in flight. It is separate from login and signup spinners.
  - `reauth(proof: ReauthRequest)`: calls the API with a password or mailed-code proof. On success it calls `useCredentialStore().adoptSession(data)`. It always clears `reauthing` afterwards.

## Relationships
- `src/modules/account/stores/credential.ts`: `reauth` hands the re-minted session to its `adoptSession`. This is the only coupling; the two stores share no other state.
- `ReauthDialog.vue`: the dialog UI that this store and these helpers serve.
- `src/modules/account/index.ts`: neighbor in the module graph. The file content doesn't show how it uses this store.
- `reauth-dialog-viewer-change.spec.ts`: test neighbor. Its name suggests it covers the viewer-change behavior.

## Notes
- `reauth` reads the viewer's id from the session store before the request and again when the answer lands. If the id differs, it throws `Error('REAUTH_VIEWER_CHANGED')` and the token is not adopted. "Nobody signed in" counts as a change.
- The browser stores the response's cookies before any script runs. If another person took over meanwhile, the HttpOnly cookie can still end up under the next viewer, and only the server can refuse that. The client check guards only the adopted token.
- A rejected `reauth` carries the API's error. A 422 means a wrong password or code; the API keeps 401 for "your session is gone".
- `sendReauthCode` resolves to the server's cooldown. Counting it down in the UI avoids the endpoint's 429.
- `reauthMethods` and `sendReauthCode` are plain functions, not store actions, and keep no state.
