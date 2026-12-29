---
source: src/modules/account/components/LinkTokenConfirmCard.vue
source_sha256: b4cb244318c7c18ec8ff557c6566b383f991af2090d474cfd549c70023c25503
context_sha256: 264fb70c6b630eb9a0078f2b68963aab70e91a48d4c41cbda7c37582270d0c7f
generated_at: 2026-12-29T05:56:06.072909+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/LinkTokenConfirmCard.vue

## Purpose
A shared card for "the link in your email is the credential" pages. It shows one token field prefilled from the URL `#token=` fragment and one submit button, with any error shown in place. The owning page supplies its wording, `data-test` hooks, the store call that spends the token, and the success route. The card handles reading and scrubbing the fragment, validation, the success toast and the redirect. Spending is behind a submit button instead of firing on mount, so a mail scanner that prefetches the URL can't spend the token.

## Key elements
- **Props**
  - `copy`: full translation keys (`intro?`, `warning?`, `label`, `submit`, `tokenRequired`, `success`).
  - `testIds`: `data-test` values for the `token` field, the `submit` button and the `error` alert.
  - `spend(token)`: returns a promise. A rejection blocks the form in place.
  - `successRoute`: `'Home'`, `'Login'`, or a function returning one of them. The function is called after the spend.
  - `destructive?`: turns the submit button `error`-coloured instead of `primary`.
- **Form state**: `useStructureFormValidation` from `@guebbit/vue-toolkit`. The form is `{ token }`, prefilled by `readLinkToken(route)`. A zod schema requires a non-empty token and uses the localized `tokenRequired` message. It revalidates on locale change, and an invalid submit toasts `generic.fix-errors`.
- **`useBlockingError`**: holds `spendError`, `spendErrorType`, `reportSpendError` and `clearSpendError`. It is for failures that name no field.
- **`useLinkTokenCleanup(route, router, cb)`**: removes the token from the URL. If a newer link replaces the token, the callback updates `form.token` and clears the old error.
- **`submitForm`**
  - It clears the error, then calls `spend`.
  - On success it toasts `copy.success` and pushes the success route through `routerLinkI18n`.
  - On failure it calls `applyServerErrors`. An unmapped error goes to `reportSpendError`.
- **Template**: a `FormCard` with `#before` (optional warning alert and intro paragraph), a `v-text-field` for the token, an `InlineErrorAlert` in `#after-submit`, and a `footer` slot passed through for page-owned content such as a back link.

## Relationships
- Used by the account views `AccountRestore`, `EmailChangeConfirm`, `EmailChangeUndo`, `TwoFactorChallenge` and `VerifyEmailConfirm`. Each supplies its own copy, test ids, `spend` and `successRoute`. `src/modules/account/index.ts` is also a neighbor in the graph.
- Imports `src/infrastructure/utils/logger.ts` is not visible in this file's code, so no direct use of the logger can be confirmed here.
- Depends on `FormCard`, `InlineErrorAlert`, `fieldErrorProps`, `use-blocking-error`, `use-link-token` and `routerLinkI18n`.

## Notes
- `submitForm` records the token (`sent`) and the route name (`askedFrom`) when the button is pressed.
  - If the route changed by the time the spend resolves, the success toast still shows but the redirect is skipped. The user already left, and the answer may itself have ended the session.
  - If the token in the field changed before a rejection arrives, the error is ignored, because a refusal of an old code says nothing about the new one.
- The trailing `.then(() => undefined)` drops `router.push`'s result. Navigation failures are left to the router's own `onError`.
- Translation keys are passed in full, not as a prefix, so unused-key sweeps and grep can find them.
- The `eslint-disable` on `formElement` works around TypeScript-ESLint failing to resolve the `FormCard` instance type.
