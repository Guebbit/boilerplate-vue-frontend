---
source: tests/support/e2e/commands.ts
source_sha256: fd57a911ae8c15f98afdb2cb1b8d515544f0607a2900a951da57a3bc375c308e
context_sha256: 59818c1c293af5a08e0218d42b2e6e39c9f6ed9b0781a5e00c21bca42bb62503
generated_at: 2026-12-29T06:16:17.135239+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/commands.ts

## Purpose
Registers the project's custom Cypress commands and declares their types by merging into `Cypress.Chainable`. The commands cover data restore, login and logout, network settling, visual and accessibility checks, mailbox reads, navigation, and profile-based test skipping. They let specs run against both the demo backend (in-memory, with a `/__test` API) and the live backend.

## Key elements
- **Timeout constants**: `DEMO_RESET_TIMEOUT_MS` (30s), `APP_READY_TIMEOUT_MS` (15s) and `LIVE_RESET_TIMEOUT_MS` (60s).
- **`declare global { namespace Cypress { interface Chainable … } }`**: the typed, documented signature of each command.
- **Data and session commands**
  - `restore(scenario?)`: resets the backing data to a named scenario. The demo profile POSTs `/__test/restore`. The live profile runs the backend's restore command from `LIVE_RESET_COMMAND`. It also empties the browser HTTP cache (Chromium only).
  - `loginAs(role?)`: logs in through the real UI.
  - `loginAsFast(role?)`: signs in with one `POST /account/login` and sets the `__Host-isAuth` hint cookie. The next `cy.visit()` restores the session from the refresh cookie.
  - `switchUser(role?)`: logs out and logs in as another user in the same tab, with no `cy.visit()`.
  - `logout()`: ends the session through the account menu.
  - `throughFreshPage(leave)`: runs an action that ends the page, then waits for the new page to boot.
- **Page-state and visual commands**
  - `trackNetwork()` and `settleNetwork()`: count API requests, then wait until none are in flight for two consecutive polls.
  - `freezeAnimations()`.
  - `freezeForVisual(isoTime?)`: freezes the clock, animations, caret and dev overlay.
  - `compareSnapshot(name)`: compares a viewport screenshot to the baseline in `__snapshots__`. It creates the baseline if none exists.
  - `checkPageA11y(context?)`: runs axe and fails only on `serious` or `critical` violations.
- **Profile gating commands**: `skipUnlessLive()`, `skipUnlessDemo()` and `skipUnlessMailbox()`.
- **Mail commands**
  - `emailTo(address, matches?)`: returns the newest `MailedEmail` for an address. It reads the demo `/__test/emails` outbox, or Mailpit in the live profile. The optional `matches` filter is a `MailFilter`. It fails the test if no email is found.
  - `sentSubjects()`: lists the subjects in the mailbox, for asserting that a mail was not sent.
  - A 2FA command, declared after `throughFreshPage` and `pickOption`, types the mailed 2FA code into a field. Its full signature falls outside the visible part of the file.
- **Navigation commands**
  - `navigateTo(path)`: follows a desktop-bar entry by `href`.
  - `navigateViaMenu('account' | 'admin', path)`: follows an entry in one of the app bar's menus.
  - `pickOption(activatorSelector, label)`: picks an option in a Vuetify select or autocomplete by ARIA role.

## Relationships
- **`scripts/e2e/reset-command.ts`**: the file imports `withScenario`, which supports the live-profile restore.
- **`scripts/e2e/mail-message.ts`**: the file imports `parseMailpitMessage` and the `MailedEmail` type. Together they turn Mailpit messages into the shape `emailTo` returns.
- **`scripts/e2e/mail-filters.ts`**: it is not imported in the visible portion, but `emailTo` takes a `MailFilter`, which presumably comes from here.
- **`scripts/e2e/contract-mismatch.ts`**: the file imports `isContractMismatch`. The visible portion does not show how it is used.
- **`./scenario`** (`loadScenario`, `seedAccount`), **`./login-challenge`** (`answerChallengePage`), **`../stub`** (`asStub`) and **`../scenario-description`** (`E2ERole`) are other imports from the support layer. The visible portion does not show how most of them are used.
- **Consumers**: the account specs (`password-reset`, `profile`, `registration`, `two-factor`), `users.cy.ts`, and the `ac*` journey specs under `tests/e2e/specs/journeys/` call these commands. Examples are `restore`, `loginAs`, `emailTo` and the `skipUnless*` commands.

## Notes
- Call `trackNetwork()` before `cy.visit()`, because an intercept registered after navigation misses the requests the page makes on mount.
- `loginAs` is the command for journeys about signing in. `loginAsFast` is meant for sweeps that sign in once per persona.
- Specs that depend on mail run in both profiles when a mailbox exists. In the live profile that proves real SMTP delivery. Against the demo profile, `skipUnlessLive` tests are skipped, not faked green.
- Restoring `blank` leaves no rows, so a spec that uses it must create whatever it asserts on.
- In the live profile with no `LIVE_RESET_COMMAND`, `restore` restores nothing. Naming a scenario without a `{scenario}` placeholder in that command throws.
