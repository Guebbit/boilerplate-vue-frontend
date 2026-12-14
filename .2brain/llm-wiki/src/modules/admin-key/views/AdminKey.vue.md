---
source: src/modules/admin-key/views/AdminKey.vue
source_sha256: 293365c35020e16266a5ace0b58788f49d21e7c3d94dc1cea2c3453f1655bf33
context_sha256: eed0e6dce2a60f0e30ab549df0ca9e0de1d123161fed6b5e0b803844d75532eb
generated_at: 2026-12-14T08:19:45.076785+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/views/AdminKey.vue

## Purpose
The admin key screen: a single password field where a visitor types an admin key. The key is checked against the server before being kept, so a wrong key is refused on the field and never appears accepted. Once kept, the key is used as the bearer from then on, and the visitor is sent on to the page they were headed for (`?continue=`).

## Key elements
- **`export default { name: 'AdminKeyPage' }`**: a separate non-setup `<script>` block that gives the component a stable name for devtools and `<KeepAlive>`, since `<script setup>` can't declare one.
- **`key`**: the typed value (`ref('')`), bound to the `v-text-field` (`type="password"`, `autocomplete="off"`, `data-test="admin-key-input"`).
- **`keyField`**: a template ref to the field, used to return focus to its `<input>` after a refusal.
- **`isSubmitting`**: set while the check runs. It is passed to `FormCard` as `loading`, which disables the submit.
- **`submitError` / `submitErrorType`, `report`, `warn`, `clear`**: from `useBlockingError()`, which holds the message shown in `InlineErrorAlert` (`data-test="admin-key-error"`).
- **`destination()`**: returns `route.query.continue` if `isSameOriginPath` accepts it, otherwise `routerLinkI18n({ name: 'Home' })`. The string is pushed as-is rather than wrapped in `{ path }`, because the router only reads the query and hash out of a string.
- **`showRefusal(error)`**: if the error is answered (`isAnswered`) with status 401, it shows `admin-key-page.error-wrong-key` via `warn`, keeps the typed text, and focuses the input on `nextTick`. Any other error (network, 5xx, other 4xx) goes to `report`.
- **`submitForm()`**: clears the error and sets `isSubmitting`. It calls `checkKey(key.trim())`. On success it calls `signInWithKey(typed)` and then `router.push(destination())`. On failure it calls `showRefusal`. `isSubmitting` is reset afterwards.

## Relationships
- **`../session`** (`src/modules/admin-key/session.ts`): supplies `checkKey`, which verifies the key with the server, and `signInWithKey`, which keeps the key once accepted.
- **`src/infrastructure/utils/logger.ts`**: no direct use in this file's code.
- **`src/modules/admin-key/tests/admin-key-view.spec.ts`**: the spec for this view. The `data-test` attributes (`admin-key-input`, `admin-key-error`) are the hooks it can target.
- It also uses `FormCard`, `InlineErrorAlert`, `routerLinkI18n`, `isAnswered`, `isSameOriginPath`, `useBlockingError`, `vue-router` and `vue-i18n`.

## Notes
- Only a 401 is treated as expected input: it is shown as a warning on the field. Other failures are reported as the generic blocking error.
- The key is trimmed before checking and before being kept.
- `continue` is only honored when it is a same-origin path. Anything else falls back to Home.
- `keyField.value?.$el` is typed `any` by Vue, so the code checks `instanceof HTMLElement` before querying the input.
