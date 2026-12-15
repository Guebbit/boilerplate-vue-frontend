---
source: src/modules/account/tests/link-token-confirm-card.spec.ts
source_sha256: 2253ce2bc673d3be1ba785382911635bcd3edda4851bca319e5d0974cec062d8
context_sha256: 049c9e8c1a72ffce1f710a875b307690232ccc2f7b6769e3211597e95b386052
generated_at: 2026-12-14T10:21:38.513958+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/link-token-confirm-card.spec.ts

## Purpose
Vitest spec that mounts the real verify-email, email-change-undo and account-restore pages, which all share `LinkTokenConfirmCard`. It checks that the token is read from the `#token=` URL fragment and scrubbed from the URL, that nothing is spent on mount, that a submit spends exactly that token and navigates to the page's own route, and that a refusal blocks the form in place.

## Key elements
- `router`: a memory-history router with a `/:locale` parent route whose children come from `collectModuleRoutes(enabledModules)`. Success navigation resolves route names through it.
- `mountPage(page, action)`: spies the named profile-store action (`confirmEmailVerification`, `undoEmailChange` or `restoreAccount`) with `mockResolvedValue(undefined)` before mounting. It then mounts the page with the router, vuetify and i18n plugins. After mounting, it spies `router.push`. It returns `{ wrapper, spend, navigate }`.
- `submit(wrapper)`: triggers `submit` on the form and awaits `flushPromises`.
- `beforeEach`: sets a fresh active Pinia and loads the `en` locale.
- Test cases in `describe('LinkTokenConfirmCard')`:
  - Verify-email prefills the token from the fragment, empties `router.currentRoute.value.hash`, and does not call the store on mount.
  - Submit calls the store exactly once with `abc123` and pushes `{ name: 'Home' }`.
  - An empty token shows a field message and sends nothing.
  - A rejected `TOKEN_INVALID` problem renders `[data-test=verify-email-confirm-error]` and does not navigate.
  - Email-change undo spends `undo1` and pushes `{ name: 'Login' }`.
- Nested `describe('the account-restore page')`:
  - The page uses the ordinary tone, with no `.v-alert` and no `bg-error` on the submit button.
  - A submit spends `res1` and pushes `Login`.
  - A 422 error naming the `token` field shows under the field, not in the alert.
  - A 422 error with no field renders `[data-test=account-restore-error]`.

## Relationships
- Mounts `src/modules/account/views/VerifyEmailConfirm.vue`, `src/modules/account/views/EmailChangeUndo.vue` and `src/modules/account/views/AccountRestore.vue` as the units under test.
- Spies the store actions on `useAccountProfileStore` from `src/modules/account/stores/profile.ts`, so the store is never really called.
- Calls `wireModulesIntoCore()` from `tests/support/unit/wire-modules.ts` at import time, which sets up the module wiring the router and pages rely on.
- Uses `aProblem(status, errors)` from `tests/support/unit/fixtures.ts` to build the rejected API problem values.

## Notes
- The store action must be spied before mount, because the views destructure it at setup.
- `router.push` is spied only after mount so the fragment scrub (a `replace`) still runs for real. Tests assert the push target, not where the test router can actually go.
- Success destinations differ by page: verify-email goes to `Home`, while email-change undo and account restore go to `Login`. The spec notes that restoring signs nobody in.
- Account-restore separates field-level server errors (shown under the input) from errors that name no field (shown in the page's error block).
