---
source: src/modules/account/tests/password-breach-hint.spec.ts
source_sha256: f936e0b60108eec6bb3a7ba6d4ba9624fd19f9b11643f0683e51e675a9f24900
context_sha256: 1dee2b07bcba2bfa544426513375ea1c009d41755ed637bb1eeef4e462da7fac
generated_at: 2026-12-14T10:23:44.751252+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/password-breach-hint.spec.ts

## Purpose
Integration-style Vitest spec that mounts the three real forms wired to `usePasswordBreachCheck` (`ProfilePasswordChange`, `PasswordResetConfirm`, `Signup`) and verifies the breach hint is wired in correctly. It does not retest the debounce logic, which `use-password-breach-check.spec.ts` covers in isolation. It uses fake timers so the real debounce delay doesn't make the suite slow or flaky.

## Key elements
- `DELAY` (500 ms): how far the fake timers advance so the debounced check fires.
- `router`: memory-history router with a `/:locale` parent route whose children come from `collectModuleRoutes(enabledModules)`.
- `responses`: per-test map of `"METHOD url"` to response payload. `POST /account/password/check` is reset to `{ breached: false }` in `beforeEach`, and the tests override it.
- `vi.mock('@/infrastructure/http')`: replaces `orvalMutator` with a mock that looks up `responses` and returns the result through `parseOrvalFixture`.
- `checkCallCount()`: counts `orvalMutator` calls to `/account/password/check`.
- `mountPasswordChangeForm`, `mountPasswordResetPage`, `mountSignupPage`: mount helpers. The reset and signup helpers use the router. Signup also stubs `RouterLink`, because the static-page routes it targets aren't in the module-only router.
- Test cases:
  - `ProfilePasswordChange`:
    - Shows `[data-test=password-breach-warning]` after the debounce settles on a breached password.
    - Collapses a burst of keystrokes into one request.
    - Never blocks submit: with a strong but breached password, `POST /account/password` is still called and no `password-change-error` appears.
  - `PasswordResetConfirm`: the warning appears for a breached value and clears once the value is fixed.
  - `Signup`: the warning appears for a breached password.

## Relationships
- `@/infrastructure/http` (`src/infrastructure/http/index.ts`): its `orvalMutator` is mocked, and the spec inspects its calls.
- `ProfilePasswordChange.vue`, `PasswordResetConfirm.vue`, `Signup.vue`: the components under test.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` parses mock responses against the API schema.
- `tests/support/unit/account-view.ts`: `accountView` builds the `GET /account` fixture for the submit test.
- `tests/support/unit/config-answer.ts`: `configAnswer` supplies the `GET /config` response for Signup.

## Notes
- `beforeEach` enables fake timers, clears mocks, creates a fresh Pinia, resets config (`resetConfig`), and loads the `en` locale via `loadLocale` from `@/i18n`. `afterEach` restores real timers.
- Tests are written as returned promise chains rather than `async/await`.
- Each wait is `vi.advanceTimersByTimeAsync(DELAY)` followed by `flushPromises`.
- The submit test's password (`Password1!`) is chosen to meet `usersPasswordSchema`'s length bounds. This shows the breach check is separate from strength validation and never gates submission.
- The `PasswordResetConfirm` and `Signup` suites navigate to `/en/password-reset-confirm` and `/en/signup` before each test.
- The spec also imports `@/ui/vuetify`, `@/kernel/registry`, and `@/modules` to build the mount plugins and router.
