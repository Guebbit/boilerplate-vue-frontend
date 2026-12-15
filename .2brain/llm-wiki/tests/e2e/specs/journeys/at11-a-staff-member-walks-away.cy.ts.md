---
source: tests/e2e/specs/journeys/at11-a-staff-member-walks-away.cy.ts
source_sha256: 8e4b42ea212faf988b87a40dd8870c84e15cbc98513eede724b2013a6dd3c9f1
context_sha256: bad4e72431e22a76019b2e8f6716a7ce98306932ab12224c80a22234724585fd
generated_at: 2026-12-14T11:48:01.486374+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/at11-a-staff-member-walks-away.cy.ts

## Purpose
Cypress journey test "AT11 · A staff member walks away". It checks idle-session behavior. Customer sessions never idle out. Staff sessions end after 30 minutes without a request, and the page asks "Still there?" two minutes before that. The server is the authority on idle timeouts, not the tab. The file is tagged `requires-module: account`, and each test skips unless the app is in demo mode (`cy.skipUnlessDemo()`).

## Key elements
- **Constants**
  - `PAST_IDLE_MS` is 31 minutes.
  - `BEFORE_WARNING_MS` is 27 minutes.
  - `INTO_WARNING_MS` is 90 seconds.
  - `ENDED` is the "session ended after a period of inactivity" toast text.
  - `SIGN_IN` is a regex matching `/account/login` and `/account/login/2fa`.
  - `DIALOG` is the `[data-test=idle-session-dialog]` selector.
- **`beforeEach`**: visits `/en`, calls `cy.restore()`, then visits `/en` again.
- **Test 1, customer**: the sign-in response's `account.activity.idleTimeoutSeconds` is `undefined`. After a 31-minute jump there is no dialog and the profile page still loads.
- **Test 2, staff (manager)**:
  - Sign-in reports `idleTimeoutSeconds` of 1800. It takes two `signIn` responses: the code challenge, then the session.
  - One jump of 27 minutes plus 90 seconds shows the alertdialog with "Still there?" and "It ends in".
  - "Stay signed in" (`idle-session-stay`) dismisses the dialog and restarts the clock.
  - After ignoring the prompt, the toast appears and the URL goes to `/login` with a `continue` parameter.
  - The test then signs in again, answering the TOTP challenge if the account has a secret. It lands back on `/en/profile`, where the sessions list shows exactly one item.
- **Test 3, server authority**: only the server clock moves, so the tab shows no dialog. The next menu click is refused and the login page appears with the toast. A second device from `loginDevice` is then refused with 401 and `SESSION_IDLE`. In `jwt` session mode this happens at `refreshDevice`. In `cookie` mode it happens at `requestAsDevice(device, 'GET', '/account')`.
- **Test 4**: "Sign out" (`idle-session-leave`) in the prompt leaves at once. The login link shows and the user menu is gone.

## Relationships
- `tests/support/e2e/harness.ts` provides `loginDevice`, `refreshDevice` and `requestAsDevice`. These sign in a second device and make API calls as that device, outside the browser tab.
- `tests/support/e2e/login-challenge.ts` provides `answerChallengePage`. It answers the authenticator-code step when the test signs in again by hand.

## Notes
- `cy.travelEverywhere` moves both the browser `Date` and the server demo clock. `cy.travel` moves only the server clock.
- The warning is reached in a single jump on purpose. A request partway through would count as activity and restart the idle clock.
- Passive polls and cross-tab activity sharing are not covered here. The header comment says unit and integration tests cover them.
