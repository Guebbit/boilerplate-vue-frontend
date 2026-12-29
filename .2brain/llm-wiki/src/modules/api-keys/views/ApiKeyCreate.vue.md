---
source: src/modules/api-keys/views/ApiKeyCreate.vue
source_sha256: 0d73826808dc7b2f59681f335bc4fb89d7ebbe636099bab91e0cb6fa5067ea39
context_sha256: ebadc27a4f7197a159fcda18977cca7b880ed43054227d1fe94e09a235750f53
generated_at: 2026-12-29T06:02:43.379132+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/views/ApiKeyCreate.vue

## Purpose
The "create API key" page. It shows a form (name, permissions, expiry) and mints a credential through the api-keys store. The one-time secret is held only in local component state and shown in a reveal modal. No detail page exists for a key, so dismissing the modal returns to the `ApiKeysList` route.

## Key elements
- **Named component block**: a separate `<script>` block sets `name: 'ApiKeyCreatePage'`, which `<script setup>` cannot do. This gives devtools and `<KeepAlive>` a stable name.
- **`useStructureFormValidation`** (from `@guebbit/vue-toolkit`): provides `form`, `formErrors`, `showFormErrors`, `isDirty`, `isSubmitting`, `handleSubmit`, `applyServerErrors` and `setFieldError`. It is validated with `apiKeyCreateSchema`. It revalidates when `locale` changes and toasts `generic.fix-errors` on invalid input.
- **`latestExpiry`** (computed): converts the store's `maxExpiresAt` into local `datetime-local` text for the date input's `max`. If `maxExpiresAt` is unset, the picker is unbounded and the server's 422 is the guard.
- **`submitForm`**: clears the submit error, then runs `handleSubmit`. It builds a `CreateApiKeyRequest`, converting `expiresAt` to an ISO instant, and calls `mintCredential`. On success it stores `created.secret` in `revealedSecret`. If the page was already left (`pageGone()`), it calls `warnSubmit` with `api-key-create-page.secret-lost` and does not reveal the secret.
- **`permissionsRefused`**: reads `details.permissions` from a refusal (via `getFirstApiError`). `submitForm` uses it to set a per-key error on the permissions combobox with `setFieldError`. Other errors go to `applyServerErrors`, and unmapped ones go to `reportSubmitError`.
- **`useBlockingError`**: holds the inline `submitError`, so a failed mint blocks the form in place instead of showing a toast.
- **`curlCommand`** (computed): builds a `curl -H "Authorization: Bearer <secret>"` call against `<api base>/locales`. It uses `readApiUrl()` and falls back to `location.origin`. It is shown in the modal with a `CopyButton`. It is never stored, logged or put in a URL.
- **`handleSecretDone`**: calls `markSaved()` to lift the leave guard, toasts success, clears the secret and pushes `ApiKeysList`. The push is fire-and-forget (`void`), so a navigation failure can't turn a completed mint into an error.
- **Template**: `SecretRevealModal`, then a `FormCard` with `v-text-field` (name), `v-combobox` (permissions, multiple chips), a static note that permissions are fixed, a `datetime-local` expiry field, and an `InlineErrorAlert`.

## Relationships
- `src/modules/api-keys/store.ts` (`useApiKeysStore`): supplies `mintCredential` and the `maxExpiresAt` ref. The store's cache never sees the secret.
- `src/modules/api-keys/schemas.ts`: `apiKeyCreateSchema` validates the form.
- `src/infrastructure/utils/logger.ts`: listed as a graph neighbor. This file does not use it directly.
- `src/modules/account/views/TwoFactorChallenge.vue`: listed as a graph neighbor. This file has no direct interaction with it.
- `src/modules/api-keys/tests/api-key-create-view.spec.ts`: the view's own spec.
- `tests/cross-cutting/module-map.spec.ts`: a cross-cutting test, probably covering module structure.
- Shared pieces used here:
  - UI: `FormCard`, `SecretRevealModal`, `InlineErrorAlert`, `CopyButton`, `fieldErrorProps`.
  - Session and guard: `useSessionStore` and `useLeaveGuard`.
  - Error and page-state helpers: `useBlockingError`, `usePageGone` and `getFirstApiError`.
  - Config: `readApiUrl`.
- Navigates to the `ApiKeysList` route, both from the form's back link and after the modal is dismissed.

## Notes
- The secret exists only in `revealedSecret` and in `curlCommand`, which is derived from it. If the page is gone before the response arrives, the secret is not shown. The user gets a "secret lost" warning instead.
- The permissions combobox is free-form, so the server decides which keys are valid. A refusal lists the rejected keys and is kept until the permissions change.
- The `eslint-disable` comments cover template-ref typing for `FormCard.formElement` and the intentionally floating router push.
