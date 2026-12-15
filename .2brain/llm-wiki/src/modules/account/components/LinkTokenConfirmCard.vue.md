---
source: src/modules/account/components/LinkTokenConfirmCard.vue
source_sha256: 2a5925576b31a9b0245894e94767339160d54c472a4278561e4b2396afe16469
context_sha256: 264fb70c6b630eb9a0078f2b68963aab70e91a48d4c41cbda7c37582270d0c7f
generated_at: 2026-12-14T10:07:25.772040+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/LinkTokenConfirmCard.vue

## Purpose
A shared card for "the link in your email is the credential" pages. It shows one token field prefilled from the URL `#token=` fragment, plus a submit button and an in-place error. The owning page supplies its wording, `data-test` hooks, the store call that spends the token, and the success route. The card handles the rest: reading and scrubbing the fragment, validation, the success toast and the redirect. Submission is deliberately a button press rather than an auto-fire on mount, so a mail scanner prefetching the URL cannot spend the token.

## Key elements
- **Props**
  - `copy`: full translation keys (`intro?`, `warning?`, `label`, `submit`, `tokenRequired`, `success`). They are full keys, not a prefix, so they stay greppable.
  - `testIds`: `data-test` hooks for the `token` field, the `submit` button and the `error` alert.
  - `spend(token)`: the store call that spends the token. Its rejection blocks the form in place.
  - `successRoute`: `'Home'` or `'Login'`. Use `Home` when the session survives the action and `Login` when the server ended it.
  - `destructive?`: makes the submit button `error`-coloured instead of `primary`.
- **`useStructureFormValidation`** (from `@guebbit/vue-toolkit`):
  - Provides `form`, `formErrors`, `showFormErrors`, `isSubmitting`, `handleSubmit` and `applyServerErrors`.
  - The initial token comes from `readLinkToken(route)`.
  - The zod schema requires a non-empty token and uses `copy.tokenRequired` as the message.
  - It revalidates on locale change.
  - An invalid submit toasts `generic.fix-errors`.
- **`useLinkTokenCleanup(route, router)`**: removes the token fragment from the URL after mount.
- **`useBlockingError`**: holds the in-place `spendError` and its type, with `report` and `clear`.
- **`submitForm`**:
  1. Clears the previous error.
  2. Calls `spend(token)`.
  3. On success, toasts `copy.success` and pushes `routerLinkI18n({ name: successRoute })`.
  4. On failure, calls `applyServerErrors`. A server error that maps to a field lands on that field. Otherwise `reportSpendError` shows it in the alert.
- **Template**: a `FormCard` (size `md`) with these slots:
  - `#before`: an optional warning `v-alert` and an optional intro paragraph.
  - The default slot: the `v-text-field` for the token.
  - `#after-submit`: an `InlineErrorAlert`.
  - `#footer`: exposes a `footer` slot to the page, e.g. for a back link.

## Relationships
- `src/infrastructure/utils/logger.ts` is listed as a graph neighbor, but this file's code does not use it directly.
- Consumed by the pages `AccountRestore.vue`, `EmailChangeConfirm.vue`, `EmailChangeUndo.vue`, `TwoFactorChallenge.vue` and `VerifyEmailConfirm.vue` in `src/modules/account/views/`. Each supplies its own copy, test IDs, `spend` call and success route.
- Listed alongside `src/modules/account/index.ts` in the module graph.
- Depends on `FormCard`, `InlineErrorAlert`, `fieldErrorProps`, `use-blocking-error`, `use-link-token` and `routerLinkI18n` for the form shell, error display, field-error props, blocking error state, token reading and cleanup, and i18n-aware route links.

## Notes
- The `spend` rejection only reaches the in-place alert when `applyServerErrors` cannot map it to a field (`onUnmapped`).
- The `.then(() => undefined)` after `router.push` discards the push result on purpose. A failed navigation is the router's `onError` to report, not this form's.
- The token is removed from the URL on mount, so it does not carry into analytics (Umami, Faro) or browser history.
- The `eslint-disable` on `formElement` works around TypeScript-ESLint's difficulty resolving the `FormCard` instance type from a template ref.
