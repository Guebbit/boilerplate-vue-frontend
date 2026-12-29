---
source: src/modules/personal-tokens/views/PersonalTokenCreate.vue
source_sha256: 9d507a35c0ec522297266fa7c2050005377554a2809b073501eb89220b643c32
context_sha256: ced345dde72613d71512b7896271ac9d8fdce66ceb3d11af0e84b12f18a7bb8b
generated_at: 2026-12-29T06:09:23.363493+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/personal-tokens/views/PersonalTokenCreate.vue

## Purpose
Page for creating a personal access token. The server's `options` (what a token may hold) drive a form with a name, permissions and an expiry. On success the one-time secret is held locally and shown in `SecretRevealModal`. Pressing `Done` returns to the token list, since there is no detail page.

## Key elements
- **Named script block**: exports `name: 'PersonalTokenCreatePage'` so the SFC has a stable component name alongside `<script setup>`.
- **`fetchOptions`**: calls the store's `loadOptions`, toggling `optionsLoading` and `optionsFailed`. On failure it reports the error through `useObservabilityStore().captureException`. It runs on mount and is also the retry handler.
- **`permissionItems`**: computed select entries from `permissionGroupsOf(options.permissions, session.tenantAbility.rules)`. Each subject gets a `subheader` entry (via `subjectWord`), followed by its rules (labelled via `ruleWords`). Rules the viewer holds only over their own records are labelled with `item-own`.
- **`latestExpiry`**: converts `options.maxExpiresAt` into local `datetime-local` format by shifting for the timezone offset.
- **`useStructureFormValidation`**: provides the `form` (`name`, `permissions`, `expiresAt`), `formErrors`, `isDirty`, `handleSubmit`, `applyServerErrors` and `setFieldError`. It validates against `personalTokenCreateSchema(() => options.value?.maxExpiresAt)`, revalidates on locale change, and shows a `generic.fix-errors` toast when the form is invalid.
- **`useLeaveGuard`**: warns before leaving a dirty form while the session is authenticated. `markSaved` lifts the warning.
- **`permissionsRefused`**: reads `details.permissions` from a mint error (via `getFirstApiError`) and returns the refused rule IDs.
- **`submitForm`**: clears the blocking error, validates, and calls `createToken` with `expiresAt` converted to an ISO instant.
  - On success it stores the secret in `revealedSecret`. If `usePageGone()` reports the page was left, it calls `warnSubmit` with `secret-lost` instead.
  - On error, refused permissions become a per-rule field error on `permissions`. Other errors go to `applyServerErrors`, and `reportSubmitError` is the fallback for unmapped ones.
- **`curlCommand`**: computed `curl` example using the revealed secret against `<api url>/locales`. The base comes from `readApiUrl()`, resolved against `location.origin`. It is empty until a secret exists.
- **`handleSecretDone`**: calls `markSaved`, shows a success toast, clears the secret and pushes the `PersonalTokensList` route without awaiting it.
- **Template**: `SecretRevealModal` containing the curl command and a `CopyButton`. If options failed, an `InlineErrorAlert` with a retry button replaces the form. Otherwise a `FormCard` holds a `v-text-field` for the name and a `v-select` for permissions (multiple, chips). The rest of the template is not shown here.

## Relationships
- `stores/own.ts`: `usePersonalTokensStore` supplies `options`, `loadOptions` and `createToken`.
- `domain/permission-groups.ts`: `permissionGroupsOf` groups permissions by subject for the select.
- `composables/use-permission-words.ts`: `subjectWord` and `ruleWords` give the display text for subjects and rules.
- `schemas.ts`: `personalTokenCreateSchema` validates the form and uses the server's `maxExpiresAt`.
- `tests/create-view.spec.ts`: the spec for this view.
- `utils/logger.ts` and `account/views/TwoFactorChallenge.vue`: graph neighbors, but no direct interaction is visible in the shown portion of this file.

## Notes
- The secret is shown once and exists only in the local `revealedSecret` ref. If the user leaves before it arrives, they get a warning (`warnSubmit`), per the "shown here or never" comment.
- Navigation after `Done` is fire-and-forget (`void router.push`). The comment says a failed navigation must not turn a completed mint into an error toast.
- The curl command targets `GET /locales`, which returns 200 for any valid token and 401 for an unknown one.
- The page is lint-annotated around two typing limits: the `FormCard` template ref's instance type and floating promises.
