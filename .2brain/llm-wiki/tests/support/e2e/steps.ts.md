---
source: tests/support/e2e/steps.ts
source_sha256: 0641346c821462c33498ac927889f995cad8ee3e5bf183550231b7c500e4c01d
context_sha256: 12ac41032147d97c561cae04c2a5e624f007f0d45c6a94f9760e418162c09935
generated_at: 2026-12-14T12:00:14.184286+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/steps.ts

## Purpose
A shared library of Cypress step helpers that several end-to-end journeys use identically: signing up, signing in, reading audit rows, solving the human check, and similar. They are plain functions over `cy`, not custom commands, so a journey's code shows what it is driving. A story's own steps stay in its spec. Only steps that two or more stories perform the same way live here.

## Key elements
- **Account flows**
  - `signUp(email, password)` visits `/en/signup`, calls `fillSignupForm`, and expects `#home-page`. The user is left signed in and unverified.
  - `fillSignupForm` fills the signup form already on screen. It ticks the required terms checkbox, not the optional analytics one.
  - `signInWith(email, password)` visits `/en/login` and calls `submitLoginForm`. Use it for accounts a journey created itself. `cy.loginAs` covers seeded accounts.
  - `submitLoginForm` fills and submits the login form already on screen, then waits for the URL to leave `/login`.
  - `refuseALogin()` posts a wrong password for the demo `user` account directly to `/account/login`. This creates an audit incident for the operator trail to show.
- **Polling**
  - `eventually(read, isDone, attemptsLeft = 20)` re-reads every 500 ms until `isDone` passes. It yields the last read either way, so the caller's own assertion reports the final state.
  - `carriesAnotherLink(known)` is a predicate over `MailedEmail`. It is true when the mail has a `linkUrl: ` line different from `known`.
- **Staff lists**
  - `listedIds()` yields the row ids parsed from the `[data-test=row-view]` hrefs.
  - `submitSearch()` and `resetSearch()` click search or reset, then wait for the network to settle.
- **Antibot and admin**
  - `solveHumanCheck()` ticks the altcha widget (`force: true`) and waits for `data-state=verified`.
  - `adminMenuLinks()` opens the admin menu, yields its link hrefs, and closes it with Esc.
  - `isTurnedBack(path)` asserts that the router redirects to `/en` with a `.v-alert` notice.
- **API and downloads**
  - `refusedWith(device, method, path, body, status, code?)` makes a call as a second device through `requestAsDevice`. It asserts the HTTP status and, optionally, `errors[0].code`.
  - `servedFileName(header)` extracts the filename from a `content-disposition` header using the `content-disposition` package.
- **Audit**
  - `AuditRowLike` is the audit row shape the history journeys read.
  - `auditRowsFor(targetId)` reads the admin audit API (`GET /audit?target=…&pageSize=100`) as the `admin` role and yields the items.
  - `auditHas(targetId, action)` polls through `eventually` until a row with that `action` exists.

## Relationships
- **Imports**
  - `./harness` supplies `requestAsDevice`, `Device`, and `DeviceResponse`.
  - `scripts/e2e/mail-message` supplies the `MailedEmail` type.
- **Consumers**
  - The journey specs among the neighbors (ac5, ac6, ac13, ac14, ac16, ac18, ac20, ac21, at10) use these steps. `ac18` is the antibot journey and uses `solveHumanCheck`.
  - The webhooks, a11y, and harness specs, and `scripts/e2e/device-session.ts` and `scripts/lighthouse/evaluate.ts`, are also linked in the dependency graph.

## Notes
- `submitSearch` and `resetSearch` need network tracking to have been set up before the visit.
- `solveHumanCheck` only applies to the antibot run. Other runs have no human check to solve.
- `eventually` exists because some consequences, such as refunds and audit writes, arrive through events after the request that caused them.
- Selectors rely on `data-test` attributes and a few ids (`#home-page`, `#signup-page`).
- The paths are hard-coded to the `/en` locale.
