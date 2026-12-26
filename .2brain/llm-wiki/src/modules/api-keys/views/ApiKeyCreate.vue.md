---
source: src/modules/api-keys/views/ApiKeyCreate.vue
source_sha256: fb2024811b6f59376a89ec02a1b89b0b792c24522af367ae42adeaa9d8259902
context_sha256: ebadc27a4f7197a159fcda18977cca7b880ed43054227d1fe94e09a235750f53
generated_at: 2026-12-24T23:39:32.749676+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/views/ApiKeyCreate.vue

## Purpose
Page for minting a new API credential. It renders a form (name, permissions, expiry), submits it through the API keys store, and shows the one-time secret in a reveal modal. There is no detail page after creation, so dismissing the modal returns to the credentials list.

## Key elements
- **Dual script blocks**: a plain `<script>` gives the component the name `ApiKeyCreatePage`. `<script setup>` holds the logic.
- **Form state**: `useStructureFormValidation` from `@guebbit/vue-toolkit`, validated with `apiKeyCreateSchema`. It manages `form`, `formErrors`, `showFormErrors`, `isDirty`, `isSubmitting`, `handleSubmit`, `applyServerErrors` and `setFieldError`. It binds to the `FormCard` `<form>` element through a template ref, and it revalidates when the locale changes.
- **`latestExpiry`**: computed from the store's `maxExpiresAt`. It is converted to local `datetime-local` format and used as the date input's `max`. If `maxExpiresAt` is unset, the picker is unbounded and the server's 422 is the only guard.
- **`submitForm`**: clears the blocking error, then calls `handleSubmit`. The submit handler builds a `CreateApiKeyRequest`, converting `expiresAt` to an ISO instant, and calls `mintCredential`. If the response has a secret, it is stored in `revealedSecret`.
- **`permissionsRefused`**: reads the refused permission keys from `details.permissions` of the first API error. `submitForm` uses them to put a per-key message on the permissions field via `setFieldError`. Any other failure goes to `applyServerErrors`, and unmapped errors go to `reportSubmitError`.
- **`useBlockingError`** (`submitError`, `reportSubmitError`, `clearSubmitError`): shows a failed mint in place through `InlineErrorAlert`, rather than as a toast.
- **`curlCommand`**: computed `curl` command that sends the secret as a Bearer token to `GET /locales`. The base URL comes from `readApiUrl()`, which is empty when the API shares the page's origin. It is shown in the reveal modal with a `CopyButton`.
- **`handleSecretDone`**: calls `markSaved()`, shows a success toast, clears the secret, and pushes the `ApiKeysList` route without waiting for it.
- **Template**: `SecretRevealModal` (shown while `revealedSecret` is set) and a `FormCard` containing a name text field, a permissions combobox (multiple, chips), a fixed-permissions note and an expiry `datetime-local` field. Field errors are shown only when `showFormErrors` is true.

## Relationships
- `src/modules/api-keys/store.ts` (`useApiKeysStore`): supplies `mintCredential` and the `maxExpiresAt` ref.
- `src/modules/api-keys/schemas.ts`: `apiKeyCreateSchema` validates the form.
- `src/infrastructure/utils/logger.ts`: listed as a graph neighbor, but this file does not use it directly.
- `src/modules/account/views/TwoFactorChallenge.vue`: a related view with no direct use in this file.
- `src/modules/api-keys/tests/api-key-create-view.spec.ts`: the view's spec.
- `tests/cross-cutting/module-map.spec.ts`: the module map spec that covers the module's structure.
- Shared UI and infrastructure used here: `FormCard`, `SecretRevealModal`, `InlineErrorAlert`, `CopyButton`, `useLeaveGuard`, `useSessionStore`, `getFirstApiError`, `readApiUrl`, `fieldErrorProps`.
- Navigates to the `ApiKeysList` route, both for the back link and after the secret is dismissed.

## Notes
- The secret lives only in the local `revealedSecret` ref. It is not stored in the store, logged or put in a URL.
- `useLeaveGuard` warns about unsaved changes. `markSaved()` is called in `handleSecretDone`, so the guard is lifted only once the modal is dismissed.
- The router push is deliberately not awaited, so a navigation failure cannot turn a successful mint into an error toast.
- The permissions field is a free-form combobox, with a note saying some permissions are fixed. The server's refusal is the real check.
