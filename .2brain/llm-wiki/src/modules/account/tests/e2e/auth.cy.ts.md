---
source: src/modules/account/tests/e2e/auth.cy.ts
source_sha256: 367b421d1d2b3587b08e2e84802afdccb07460656ab8a934c3a2812a3c2604a5
context_sha256: 8f4c4811f90697046dcc7aa9e29986c1b0040213845466abc09c927021d9fb90
generated_at: 2026-12-14T10:19:29.716421+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/e2e/auth.cy.ts

## Purpose
Cypress end-to-end suite for the account module's authentication flows: login, signup, route guards for `/profile`, `/admin` and `/users`, logout and user switching, and a live-only session-refresh test that crosses the app/API origin boundary.

## Key elements
- `signInAsAdmin(remember = false)`: helper that reads the admin account via `cy.accountOf('admin')` at command run time (after the per-test reset) and fills the login form. It optionally ticks "remember me", submits, then calls `answerChallengePage` with the account's TOTP secret, because the admin is staff.
- `describe('Authentication')`: visits `/en` and calls `cy.restore()` before each test.
- `Login` (tagged `@smoke`):
  - Covers form rendering, validation errors for an invalid or empty email, and a successful login that redirects home.
  - Checks the `__Host-session` cookie expiry. Without "remember me" it has no `expiry` (browser-session cookie). With it, the expiry is about 30 days, give or take an hour.
- `Signup`:
  - Covers form rendering and a password-mismatch error.
  - A successful signup lands on the home page signed in but unverified, with `[data-test=verify-banner]` visible.
- `Route guards`:
  - Unauthenticated users are sent to login from `/profile` and `/users`.
  - A deep link with its query (`/en/notes?page=2`) is restored after sign-in.
  - Authenticated users are redirected away from `/login`.
  - Non-admin users are redirected away from `/admin` and `/users`.
  - Authentication survives a reload.
- `Logout` (tagged `@smoke`): logs out and redirects home. A `cy.switchUser` test goes from admin to user in the same tab with no page reload. It plants a `__switchUserMarker` on `window`, checks it survives, and checks that `admin-menu` disappears while `user-menu` appears.
- `Live session refresh (live profile only)`: forces one 401 on `POST {apiUrl}/users/search` and expects the interceptor to refresh via `POST /account/refresh` and retry successfully. It asserts a 401 then a 200 on `@usersSearch` and at least 2 refresh calls (boot refresh plus the refresh triggered by the 401).

## Relationships
- `tests/support/e2e/harness.ts`: provides `skipUnlessSessionMode`, used with `this` to run the refresh test only in `jwt` session mode.
- `tests/support/e2e/login-challenge.ts`: provides `answerChallengePage`, which completes the authenticator-code step after admin sign-in.
- `tests/support/e2e/envelope.ts`: provides `rejectEnvelope(401, 'UNAUTHORIZED', 'Unauthorized')`, which builds the forced 401 reply body.
- `tests/support/problem-stub.ts`: no direct use is visible in the shown portion of the file.

## Notes
- The refresh test uses a regular `function`, not an arrow function, so that Mocha's `this.skip()` is available. It also calls `cy.skipUnlessLive()`.
- The intercepts are pinned to the API origin (`apiUrl` from `cy.env`). A bare glob would also match the app's own `/en/users` document route.
- The extra `cy.wait` assertions in the refresh test stop it from passing on the ordinary boot refresh alone.
- `__Host-session` is checked instead of the readable `isAuth` cookie because Cypress can read httpOnly cookies and a page script cannot.
- The custom commands `cy.accountOf`, `cy.loginAs`, `cy.switchUser`, `cy.restore` and `cy.skipUnlessLive` are used but defined elsewhere.
