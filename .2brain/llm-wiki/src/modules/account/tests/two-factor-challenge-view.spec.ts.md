---
source: src/modules/account/tests/two-factor-challenge-view.spec.ts
source_sha256: 2938df4fe6aad72e4fc18a08cc95c543d0b8a4a445d02eb0909180dfc275bab8
context_sha256: d932bb567855b0b6cfb7e27b8ab7b891064e9c142aa11be479d54d22fc024a1e
generated_at: 2026-12-14T10:30:46.220230+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/two-factor-challenge-view.spec.ts

## Purpose
Vitest spec for `TwoFactorChallenge.vue`, the login-time 2FA challenge view. It covers the view's accessibility fixes: the ticking countdown is no longer a live region, and a "back to login" link is always available. It also covers terminal and non-terminal error handling for rejected codes, and the guarantee that a code is sent only once while a check is in flight. The countdown announcement logic is tested separately in `use-countdown.spec.ts`. This file checks only that the view is wired to it.

## Key elements
- `wireModulesIntoCore()`: called at load time to wire modules into core before mounting.
- `push` (via `vi.hoisted`): a shared mock for the router's `push`. The `vue-router` mock also stubs `RouterLink`, `useRoute` and `useRouter`.
- `loginTwoFactor` (via `vi.hoisted`): a mock replacing the `@api` export. It returns a never-resolving promise so the in-flight state can be observed. The rest of `@api` is kept from the original module.
- `challengeExpiring(expiresAt)`: builds an `mfa` challenge with an email method. Each case controls only `expiresAt`.
- `mountChallenge({ attachTo? })`: mounts the view with the real `vuetify` and `i18n` plugins.
- `beforeEach` / `afterEach`: set a fresh Pinia and load the `en` locale. `afterEach` reloads `en`.
- Test groups:
  - **The countdown**: the visible ticking `<p>` has no `role`, and a separate `[role=status]` element exists.
  - **An expired challenge**: submit is disabled, a "Back to login" link is shown, and the live region says "expired".
  - **The way back to login**:
    - The back-to-login link is shown while the challenge is still live.
    - A 429 is terminal: the challenge is dropped, a locked-out message is shown, and the submit button is gone.
    - A 429 with policy `mfa-challenge` says "Too many wrong codes" and names no wait.
    - A 429 with policy `mfa` and `retryAfter` shows the wait in whole minutes, rounded up (60 s gives "Wait 1 minute", 125 s gives "Wait 3 minutes").
    - A 422 `TWO_FACTOR_FACTORS_OFF` keeps the form, switches the input to `inputmode=text` (backup-code mode) and shows the server message.
    - A plain 422 wrong code keeps the form.
    - A `'deletion-pending'` result pushes the route named `AccountRestoreChallenge`.
  - **While the code is being checked**: the submit button is greyed so a double press sends the code once. The view is attached to `document.body` because jsdom only submits a form from a click when it is connected. The rest of this case is not shown.

## Relationships
- `src/modules/account/views/TwoFactorChallenge.vue`: the component under test. Selectors use its `data-test` attributes, such as `two-factor-challenge-code`, `-submit`, `-back-to-login`, `-locked-out` and `-submit-error`.
- `src/modules/account/stores/two-factor.ts`: `useAccountTwoFactorStore` seeds state with `beginLoginChallenge(...)`. Tests spy on `submitLoginCode` to simulate rejections and results, and check that the store's challenge is dropped or kept.
- `tests/support/unit/wire-modules.ts`: supplies `wireModulesIntoCore`.
- `tests/support/unit/fixtures.ts`: supplies `aProblem(status, errors)`, which builds the rejected problem responses.
- `@/i18n` and `@/ui/vuetify`: the real i18n (`i18n`, `loadLocale`) and Vuetify are used, not mocks.

## Notes
- Cases use promise chains (`setValue` → `submit` → `flushPromises`) and return the promise rather than using `async`/`await`.
- Expiry is set relative to `Date.now()`: +300 s for a live challenge and −1 s for an expired one.
