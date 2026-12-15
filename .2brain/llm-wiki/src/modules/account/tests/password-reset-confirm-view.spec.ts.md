---
source: src/modules/account/tests/password-reset-confirm-view.spec.ts
source_sha256: 6515f865e95ee889ae45b3fd0d32367b06a6ab11d08a48914cf54560d225011b
context_sha256: c183dfa0d47a1bb0e8ae080cda74b5a05af89c0d51b5306397ddfec3f807594c
generated_at: 2026-12-14T10:24:14.158548+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/password-reset-confirm-view.spec.ts

## Purpose
Vitest spec that mounts the real `PasswordResetConfirm` page in both `setup` and `reset` modes and verifies when the Terms-of-Service checkbox appears and when the acceptance tick is sent. On the setup page the box is always shown and unticked. On the reset page it appears only after the API answers 422 naming `termsAccepted`. The tick is sent only while the box is visible.

## Key elements
- `wireModulesIntoCore()` – called at module load to register the enabled modules with the core before anything is mounted.
- `VALID_PASSWORD` – a password (`Str0ng!Passw0rd`) that satisfies the shared composition rule.
- `router` – a memory-history router built from `collectModuleRoutes(enabledModules)` under `/:locale`, so the page's links resolve through the real app routes.
- `mountPage(mode)` – spies on `confirmPasswordReset` of `useAccountAuthStore()` before mounting. It mounts the page with the router, Vuetify and i18n plugins, and stubs `RouterLink` as a plain `<a>` because the Terms and Privacy pages belong to a module this router doesn't carry. It returns `{ wrapper, confirm }`.
- `submit(wrapper, tick)` – types the password into both password inputs, optionally ticks `[data-test=password-reset-terms-accepted] input`, submits the form, then flushes promises.
- `termsBox(wrapper)` – finds `[data-test=password-reset-terms-accepted]`.
- `beforeEach` – sets a fresh Pinia, loads the `en` locale, and navigates to `/en/account-setup#token=a-token`.

Test cases:
- **Setup mode**
  - The Terms box is shown and unticked.
  - Submitting without ticking never calls `confirm`.
  - Submitting after ticking calls `confirm` exactly once with `('a-token', password, password, true)`.
- **Reset mode**
  - For an account that has already accepted, the box is hidden and `confirm` is called with `undefined` as the tick.
  - When `confirm` rejects once with an `aProblem(422, …)` naming `termsAccepted`, the box appears. A second submit with the box ticked then sends `true`.

## Relationships
- `src/modules/account/views/PasswordResetConfirm.vue` – the component under test, mounted with a `mode` prop.
- `src/modules/account/stores/auth.ts` – `useAccountAuthStore().confirmPasswordReset` is spied on and mocked, so no network call is made. The `(token, password, confirmation, termsAccepted)` argument order is asserted here.
- `tests/support/unit/wire-modules.ts` – provides `wireModulesIntoCore`.
- `tests/support/unit/fixtures.ts` – provides `aProblem`, which builds the 422 problem response used in the reset-mode test.

## Notes
- The spy must be created before mounting, which is why `mountPage` does it first.
- The token comes from the URL hash (`#token=a-token`) set in `beforeEach`, even for reset mode, which uses the same `/en/account-setup` URL.
- Tests return promise chains rather than using `async/await`.
