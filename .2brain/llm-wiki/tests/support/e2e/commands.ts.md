---
source: tests/support/e2e/commands.ts
source_sha256: 57e85232cdf1196d0acae6eef00e8be3f5749a44a5321e56c845e9d53a00f575
context_sha256: fcbef724ab47ae4ad8bc31ceaea9233c3a0e99d099e65f1709f8cb24fe592084
generated_at: 2026-12-14T08:46:47.694083+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/commands.ts

## Purpose
Registers the project's custom Cypress commands (`cy.restore`, `cy.loginAs`, `cy.emailTo`, and others) and augments Cypress's global `Chainable` type so specs get typed access to them. It gives specs one set of helpers for resetting data, signing in, waiting for network idle, visual snapshots, accessibility checks, mailbox reads and profile-based skipping. The same specs run against the demo (in-memory) backend and the live backend.

## Key elements
- **Timeout constants**: `DEMO_RESET_TIMEOUT_MS` (30s), `APP_READY_TIMEOUT_MS` (15s) and `LIVE_RESET_TIMEOUT_MS` (60s). The live reset is slower because the backend rebuilds the shop through several hundred real requests.
- **`declare global { namespace Cypress { interface Chainable } }`**: the typings and docs for every custom command.
- **Data and session commands**:
  - `restore(scenario?)`: resets data to a named scenario.
    - Demo profile: POSTs `/__test/restore`.
    - Live profile: runs the backend restore command from `LIVE_RESET_COMMAND`. It does nothing if that variable is unset, and throws if a scenario is named but the command has no `{scenario}` placeholder.
    - Also empties the browser HTTP cache (Chromium only).
  - `loginAs(role?)`: signs in through the real key screen.
  - `loginAsFast(role?)`: puts the admin key in `sessionStorage` before the app loads. It is meant for sweeps that visit many pages.
  - `switchUser(role?)`: logs in again in the same tab, without a reload.
  - `logout()`: drops the held key and reloads, because the app has no sign-out control.
- **Network and visual commands**:
  - `trackNetwork()` and `settleNetwork()`: count API requests, then wait until none are in flight for two consecutive polls. Call `trackNetwork()` before `cy.visit()`.
  - `freezeAnimations()`.
  - `freezeForVisual(isoTime?)`: freezes the clock, animations, caret and dev-server overlay.
  - `compareSnapshot(name)`: compares a viewport screenshot to the baseline in `__snapshots__` beside the spec. It creates the baseline if none exists.
- **Accessibility**: `checkPageA11y(context?)` runs axe. It fails only on `serious` and `critical` violations and logs the rest.
- **Profile gating**: `skipUnlessLive()`, `skipUnlessDemo()` and `skipUnlessMailbox()`.
- **Mail commands**:
  - `emailTo(address, matches?)`: returns the newest matching email as a `MailedEmail`. It reads the demo `/__test/emails` outbox, or Mailpit when running live. It fails the test if there is none.
  - `sentSubjects()`: lists every subject in the mailbox, for asserting that a mail was not sent.
  - `typeMailedTwoFactorCode(address, selector)`: reads the mailed 2FA code and types it into the given field.
- **Navigation and UI helpers**:
  - `navigateTo(path)`: follows a main-nav entry by its `href`.
  - `navigateViaMenu('account' | 'admin', path)`: follows an entry in one of the app bar's menus.
  - `pickOption(activatorSelector, label)`: picks a Vuetify select option by ARIA role.
- A command that arms email as a second factor through the profile UI is also declared. Its details are cut off in the visible portion of the file.

## Relationships
- `./scenario` supplies `adminKeyFor` and `loadScenario`, which back the sign-in commands and the scenario lookups after a restore.
- `scripts/e2e/reset-command` supplies `withScenario`, used to build the live restore command.
- `scripts/e2e/mail-message` supplies `parseMailpitMessage` and the `MailedEmail` type, so live Mailpit mail comes back in the same shape as demo outbox mail.
- `scripts/e2e/contract-mismatch` supplies `isContractMismatch`.
- `../scenario-description` supplies the `E2ERole` type.
- `../stub` supplies `asStub`.
- The `axe-core` type import backs `checkPageA11y`.
- `scripts/e2e/mail-filters` is a graph neighbor. The `MailFilter` type used by `emailTo` presumably comes from it, but its import is not visible in the shown portion.
- `a11y-sweep.ts`, `layout-checks.ts`, `touch.ts` and `e2e.ts` are neighbors in `tests/support/e2e`. Their interactions are not visible in the shown portion.

## Notes
- Call `trackNetwork()` before `cy.visit()`. An intercept registered after navigation misses the requests the page fires on mount.
- After `restore('blank')` there are no rows, so a spec must create whatever it asserts on.
- Live-only and demo-only specs should open each `it()` with the matching `skipUnless*` command, so they are reported as skipped instead of passing falsely.
- The nav bar is icon-only, so `navigateTo` matches by `href` rather than by label. Labels are translated tooltips and `aria-label`s.
- Visual specs must call `freezeForVisual` before `compareSnapshot`.
