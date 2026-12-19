---
source: src/modules/account/tests/two-factor-challenge-view.spec.ts
source_sha256: 8b192eca791f2b191923fa6e14b38544d020574e5f724d7fd28f529b7468aa1c
context_sha256: d932bb567855b0b6cfb7e27b8ab7b891064e9c142aa11be479d54d22fc024a1e
generated_at: 2026-12-19T06:17:12.181424+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/two-factor-challenge-view.spec.ts

## Purpose
Vitest component spec for `TwoFactorChallenge.vue`, the login-time 2FA challenge view. It checks that the view is wired to the countdown announcement logic (the visible ticking text is not a live region, and a separate `role=status` element carries the announcement). It also checks that an expired or locked-out challenge leaves a "back to login" way out, that terminal and non-terminal server errors are handled correctly, and that the submit button is disabled while a check is in flight so the code is sent once.

## Key elements
- `wireModulesIntoCore()`: called at module load to wire the modules into core before anything mounts.
- `push` (hoisted `vi.fn`): mocked router `push`, used to see where the view navigates. The `vue-router` mock also stubs `RouterLink`, `useRoute` and `useRouter`.
- `loginTwoFactor` (hoisted mock): replaces the `@api` export with a promise that never resolves. This holds the login call open so a test can press the button again mid-flight. The other `@api` exports are kept.
- `challengeExpiring(expiresAt)`: builds an `mfa` challenge fixture with an email method. `expiresAt` is the only value each case varies.
- `mountChallenge({ attachTo })`: mounts the view with the real `vuetify` and `i18n` plugins.
- `beforeEach` / `afterEach`: set a fresh Pinia and load the `en` locale.
- Test groups:
  - **The countdown**: the ticking `<p>` has no `role` and contains "expires in". A distinct `form [role=status]` exists.
  - **An expired challenge**: the submit button is disabled, a "Back to login" link is shown, and the live region says "expired".
  - **The way back to login**:
    - The back-to-login control is present while the challenge is still live.
    - A 429 is terminal. The challenge is cleared, the `locked-out` message says "sign in again", the submit button is removed, and the back link remains.
    - A 429 with `policy: 'mfa-challenge'` says "Too many wrong codes" and names no minutes.
    - A 429 with `policy: 'mfa'` and `retryAfter` of 60 or 125 seconds says "Wait 1 minute" or "Wait 3 minutes" (whole minutes, rounded up).
    - A 422 `TWO_FACTOR_FACTORS_OFF` keeps the form, switches the input to `inputmode=text` (backup-code mode) and shows the error message.
    - A plain 422 is not terminal, so the form stays.
    - A `'deletion-pending'` result sends the user to the `AccountRestoreChallenge` route via `push`.
  - **While the code is being checked**: the submit button is greyed during the in-flight check (the file is cut off in this part).

## Relationships
- `src/modules/account/views/TwoFactorChallenge.vue`: the component under test. The spec finds its elements by `data-test` selectors such as `two-factor-challenge-code`, `-submit`, `-back-to-login`, `-locked-out` and `-submit-error`.
- `src/modules/account/stores/two-factor.ts`: the tests use `useAccountTwoFactorStore()`. They call `beginLoginChallenge` to seed a challenge and spy on `submitLoginCode` to simulate rejections or `'deletion-pending'`. They also read the store's `challenge` property.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`.
- `tests/support/unit/fixtures.ts`: provides `aProblem(status, errors)`, which builds the problem-style errors used in the 429 and 422 cases.
- It also imports `@/i18n` and `@/ui/vuetify`, which supply the real plugins used in `mountChallenge`.

## Notes
- The rate-limit and factors-off cases mock the store's `submitLoginCode` directly. Only the in-flight case uses the `@api` `loginTwoFactor` mock.
- The in-flight test mounts with `attachTo: document.body`, because jsdom only submits a form from a click when the form is connected.
- Several cases chain promises (`setValue` → `trigger('submit')` → `flushPromises`) and return the chain instead of using `async`/`await`.
- `use-countdown.spec.ts` covers the announcement logic itself. This file only checks that the view uses it.
