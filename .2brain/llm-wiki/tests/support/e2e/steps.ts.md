---
source: tests/support/e2e/steps.ts
source_sha256: 7afd2bd5f03e575a40b42e4b7664f3ad46054e6bb1ff6fe18b77df332a5a5db1
context_sha256: 7cc48d00a343c368f58a97fe087f387534c6f002928c67a9e704657a7c626a8b
generated_at: 2026-12-29T06:18:11.234278+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/steps.ts

## Purpose
Shared Cypress step helpers for end-to-end journeys: signing up, signing in, polling for eventual consequences, reading audit rows, and similar actions. They are plain functions over `cy`, not custom commands, so a journey spells out what it drives. A step lives here only if two or more stories perform it identically. Each story's own steps stay in its spec.

## Key elements
- **`refuseALogin()`**: sends a wrong-password `POST /account/login` as the demo `user` account. This creates an audit incident, since only refused sign-ins appear in the operator's trail. It uses a plain request and does not go through the login form.
- **`fillSignupForm(email, password)`**: fills and submits the signup form already on screen. It ticks the required terms checkbox, `signup-terms-accepted`, specifically.
- **`signUp(email, password)`**: visits `/en/signup`, fills the form, and waits for `#home-page`. The user ends up signed in and unverified.
- **`submitLoginForm(email, password)`**: fills and submits the login form already on screen, then waits for the URL to leave `/login`.
- **`signInWith(email, password)`**: visits `/en/login` and submits the form. It is for accounts a journey created itself. `cy.loginAs` covers seeded accounts.
- **`eventually(read, isDone, what, attemptsLeft)`**: polls `read` every 500 ms, up to 20 attempts. It asserts `isDone` on the last read, so a bare call works as a check.
- **`carriesAnotherLink(known)`**: a predicate factory over `MailedEmail`. It is true when a mail has a `linkUrl: ` line other than the known one, which separates a second mail from the first in one inbox.
- **`listedIds()`**: returns the ids parsed from the `href` of each `[data-test=row-view]` link in a staff list.
- **`submitSearch()` / `resetSearch()`**: click the search or reset button, then call `cy.settleNetwork()`. They need `cy.trackNetwork()` called before the visit.
- **`solveHumanCheck()`**: ticks the `altcha` widget's checkbox with `force: true` and waits for `data-state=verified`. Only the antibot run (`*.antibot.cy.ts`) has a check to solve.
- **`adminMenuLinks()`**: opens the admin menu, collects the hrefs of its `[role=menu] a` links, and closes the menu with Esc.
- **`isTurnedBack(path)`**: visits a forbidden address. It asserts a redirect to `/en` (Home) with a `.v-alert` notice.
- **`refusedWith(device, method, path, body, status, code?)`**: makes a call via `requestAsDevice` and asserts the HTTP status. When given, it also asserts that `errors[0].code` matches.
- **`servedFileName(header)`**: parses a `content-disposition` header with the `content-disposition` package and returns the filename.
- **`AuditRowLike`**: interface for an audit row (action, outcome, actorRole, targetId, metadata).
- **`auditRowsFor(targetId)`**: fetches up to 100 audit rows for a target via `cy.apiAs('admin', 'GET', '/audit?...')`.
- **`auditHas(targetId, action)`**: uses `eventually` to wait until a row with the given action exists.

## Relationships
- Imports `requestAsDevice`, `Device` and `DeviceResponse` from `./harness`, and the `MailedEmail` type from `scripts/e2e/mail-message`. The device and mail-message scripts in `scripts/e2e/` are the matching infrastructure for the multi-device and inbox steps.
- Relies on custom commands defined elsewhere: `cy.accountOf`, `cy.env`, `cy.apiAs`, `cy.trackNetwork`, `cy.settleNetwork`.
- It is consumed by the journey specs under `tests/e2e/specs/journeys/` (password, details and picture, two-factor edges, antibot login, stale mail link, "it was not me", agreements, script tokens). Module specs (registration, a11y, webhooks) and the harness spec are also neighbors. Which helpers each of these imports is not visible from this file.

## Notes
- `eventually` is for effects that arrive through events, not inside the causing request. `auditHas` is an example, since the audit write follows the request.
- `solveHumanCheck` only works in the antibot run.
- `submitSearch` and `resetSearch` hang or misbehave unless `cy.trackNetwork()` ran before the visit.
- Locale is hard-coded to `/en` in `signUp`, `signInWith` and `isTurnedBack`.
