---
source: src/modules/account/tests/two-factor-challenge-view.spec.ts
source_sha256: 43aa6fd9be91011161f8cf8742a341bf4ac57f7f221be8493402067a3fc60187
context_sha256: d932bb567855b0b6cfb7e27b8ab7b891064e9c142aa11be479d54d22fc024a1e
generated_at: 2026-12-24T23:37:06.037872+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/two-factor-challenge-view.spec.ts

## Purpose
Vitest component spec for `TwoFactorChallenge.vue`, the login-time two-factor challenge view. It checks that the view is wired to the countdown announcement logic, so the visible ticking text is not a live region and a separate `role=status` element carries the announcement. It also checks the "back to login" escape route, the handling of the different failed-submission outcomes, and that the code is sent only once while a check is in flight. The countdown announcement logic itself is tested in `use-countdown.spec.ts`.

## Key elements
- `wireModulesIntoCore()`: called at module load (imported from `wire-modules.ts`) to wire module registrations into the core before the tests run.
- `push` (hoisted `vi.fn`): the router `push` mock. `vue-router` is mocked with a stub `RouterLink`, `useRoute` and `useRouter`. Cases use `push` to see where the view sent the visitor.
- `loginTwoFactor` (hoisted mock): replaces the `@api` export with a promise that never resolves, so a case can press the button while the call is in flight. The rest of `@api` is kept via `importOriginal`.
- `challengeExpiring(expiresAt)`: builds an `mfa` challenge with an email method, a masked target and `defaultMethod: 'email'`. Each case controls only `expiresAt`.
- `mountChallenge({ attachTo? })`: mounts the view with the real `vuetify` and `i18n` plugins.
- `beforeEach` and `afterEach`: `beforeEach` sets a fresh Pinia and loads the `en` locale. `afterEach` loads `en` again.
- Test groups:
  - **The countdown:** the ticking `<p>` has no `role`, and a separate `form [role=status]` element exists.
  - **An expired challenge:**
    - Submit is disabled.
    - A "Back to login" link is shown.
    - The live region text contains "expired".
  - **The way back to login:**
    - The link is also offered while the challenge is still live.
    - A 429 is terminal. The challenge is cleared, the `locked-out` message is shown containing "sign in again", the submit button is removed and the back-to-login link stays.
    - A 429 with `policy: 'mfa-challenge'` shows "Too many wrong codes" and names no wait.
    - A 429 with `policy: 'mfa'` and `retryAfter` shows the wait in whole minutes, rounded up (60 s gives "Wait 1 minute", 125 s gives "Wait 3 minutes").
    - A 422 `TWO_FACTOR_FACTORS_OFF` keeps the form, switches the input to `inputmode` `text` (backup-code mode) and shows the server message.
    - An ordinary 422 wrong code is not terminal and the form stays.
    - A `'deletion-pending'` result pushes the route named `AccountRestoreChallenge`, exactly once.
  - **While the code is being checked:** the submit button is greyed so pressing it twice sends the code once. The visible part of this case ends at the mount with `attachTo: document.body`.

## Relationships
- `src/modules/account/views/TwoFactorChallenge.vue`: the component under test. The tests find it through `data-test` hooks such as `two-factor-challenge-code`, `-submit`, `-back-to-login`, `-locked-out` and `-submit-error`.
- `src/modules/account/stores/two-factor.ts`: `useAccountTwoFactorStore` seeds state through `beginLoginChallenge(...)`. Cases mock its `submitLoginCode` method to simulate rejections or the `'deletion-pending'` result, and read the store's `challenge`.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`.
- `tests/support/unit/fixtures.ts`: provides `aProblem(status, errors)`, which builds the problem-style errors the store rejects with.

## Notes
- Most error-path cases return a promise chain (`setValue` → `submit` → `flushPromises`) instead of using `async`/`await`.
- The in-flight test mounts with `attachTo: document.body` because jsdom only submits a form from a click when the form is connected.
- Assertions on text depend on the English locale, which is why the locale is reloaded around each test.
- The file also imports `i18n` and `loadLocale` from `@/i18n`, `vuetify` from `@/ui/vuetify`, and `queryClient` from `@/infrastructure/query-client.ts`. The last is not visibly used in the shown portion.
