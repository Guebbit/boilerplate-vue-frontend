---
source: src/modules/api-keys/views/ApiKeyCreate.vue
source_sha256: b9df72da9d1c954a30f52edf06567de2d4616955822790ad9841813f3cd554fe
context_sha256: ebadc27a4f7197a159fcda18977cca7b880ed43054227d1fe94e09a235750f53
generated_at: 2026-12-14T10:41:21.880308+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/views/ApiKeyCreate.vue

## Purpose
Page for minting a new API credential. It renders a form (name, permissions, expiry), calls the store's `mintCredential`, and shows the returned one-time secret in a reveal modal. There is no detail page to land on afterward, so dismissing the modal returns the user to the list.

## Key elements
- **Component name block**: a separate `<script>` block sets `name: 'ApiKeyCreatePage'`, which `<script setup>` cannot declare itself.
- **`useStructureFormValidation`** (from `@guebbit/vue-toolkit`): form state, validation against `apiKeyCreateSchema`, submission, and server-error mapping. It shows a `generic.fix-errors` toast on invalid input and revalidates when the locale changes.
- **`latestExpiry`** (computed): converts the store's `maxExpiresAt` into local `datetime-local` format for the picker's `max`. If `maxExpiresAt` is unset, the picker is unbounded and the server's 422 is the only guard.
- **`submitForm`**: clears the submit error, then runs `handleSubmit`. It builds a `CreateApiKeyRequest` with `expiresAt` converted to an ISO instant, calls `mintCredential`, and stores `created.secret` in `revealedSecret`.
- **`permissionsRefused`**: reads the refused permission keys from `details.permissions` of the first API error. It returns `[]` if the shape doesn't match.
- **Error handling**: refused keys are set as per-key errors on the `permissions` field. Any other error goes to `applyServerErrors`, and unmapped errors go to `reportSubmitError`. This blocks the form in place through `useBlockingError` and renders an `InlineErrorAlert`.
- **`revealedSecret`**: local ref holding the secret only while the modal is shown.
- **`curlCommand`** (computed): a `curl` command against `GET /locales` with the secret as a Bearer token, built from `readApiUrl()` and `location.origin`. It is shown in the modal with a `CopyButton`.
- **`handleSecretDone`**: calls `markSaved()` (from the leave guard), shows a success toast, clears the secret, and pushes the `ApiKeysList` route without awaiting it.
- **Template**: `SecretRevealModal` plus a `FormCard` containing a `v-text-field` (name), a `v-combobox` (permissions, as chips) and a `v-text-field` of type `datetime-local` (expiry). Errors are bound through `fieldErrorProps`.

## Relationships
- **`src/modules/api-keys/store.ts` (`useApiKeysStore`)**: supplies `mintCredential` and the `maxExpiresAt` ref.
- **`src/modules/api-keys/schemas.ts`**: `apiKeyCreateSchema` validates the form.
- **`src/infrastructure/utils/logger.ts`**: a graph neighbor, but this file doesn't import it.
- **`src/modules/account/views/TwoFactorChallenge.vue`**: a graph neighbor, with no direct interaction visible here.
- **`src/modules/api-keys/tests/api-key-create-view.spec.ts`**: the view's spec.
- **`tests/cross-cutting/module-map.spec.ts`**: a cross-cutting spec that lists the module.

## Notes
- The secret is never stored in the store, logged or put in a URL. The `curl` string is computed from the held secret and exists only in the reveal dialog.
- The router push is deliberately fire-and-forget, so a `NavigationFailure` can't turn a completed mint into an error toast. Router errors are handled by `router.onError`.
- A server-set permissions error is kept until the permissions themselves change, because of the live re-check.
- `form.value.*` fields are non-null asserted in `submitForm`, so this relies on schema validation having already passed.
- The page differs from the webhooks flow, which redirects to the new subscription's own page.
