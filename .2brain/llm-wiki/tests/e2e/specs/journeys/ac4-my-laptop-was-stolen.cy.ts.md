---
source: tests/e2e/specs/journeys/ac4-my-laptop-was-stolen.cy.ts
source_sha256: 5645136b79585222c726838f6011b3c67942b415f956d6f93e606f7d9c4a406d
context_sha256: 5674bf93be168d45eabc78afb8bb056938dca1e2d28fc0deeaf859c431d04319
generated_at: 2026-12-14T11:46:40.670894+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac4-my-laptop-was-stolen.cy.ts

## Purpose
A Cypress end-to-end journey spec for scenario AC4, "My laptop was stolen". It checks that "log out everywhere" (or revoking a session) ends the other sessions, cuts the stolen tab's access token at once through the session epoch, and cleanly logs out the current tab. It is tagged `// requires-module: account`.

## Key elements
- **Two-device model**: Cypress has only one browser, so the page acts as one device. `loginDevice('user')` makes a real login that keeps its own refresh cookie, and that stands in for the second device.
- **Test 1, "logging out everywhere from this tab ends the other device"**:
  - Logs in on the tab and as a second device.
  - On `/en/profile`, expects two `session-item` entries and one `session-current`.
  - Checks that the other device's refresh returns 200.
  - Clicks `sessions-logout-everywhere` and confirms in the dialog.
  - Checks that the other device's refresh now returns 401.
  - Checks that visiting `/en/profile` again redirects to `/login`.
- **Test 2, "the stolen device is cut at once and cannot renew its session"**:
  - The tab plays the stolen laptop.
  - The owner's device calls `DELETE /account/sessions` through `requestAsDevice` and gets 204.
  - The tab's next menu navigation to the profile page is refused.
  - In `jwt` session mode, it waits for `POST **/account/refresh` and expects 401.
  - In `cookie` mode, it waits for `#login-page`, then asserts that the `__Host-session` cookie is cleared.
  - The tab shows "Your session has expired" and lands on `/login` with a `continue` parameter. The user menu is gone.
- **Test 3, "revoking the current session logs this tab out cleanly"**:
  - Clicks revoke on the current session item.
  - Expects the login link to show and the `__Host-session` cookie to be gone.
  - Checks that a protected page redirects to login.

## Relationships
Imports `loginDevice`, `refreshDevice` and `requestAsDevice` from `tests/support/e2e/harness.ts`. These provide the second-device login, its refresh call, and authenticated API requests as that device.

## Notes
- The refresh behavior depends on the session mode. Only `jwt` mode attempts a renewal first. A `cookie` session has nothing to renew.
- `cy.getCookie` does not retry, so the cookie assertion runs only after the login page has appeared.
- Each test starts with `cy.visit('/en')` followed by `cy.restore()`.
