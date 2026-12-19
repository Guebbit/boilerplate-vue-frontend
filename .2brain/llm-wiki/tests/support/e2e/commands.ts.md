---
source: tests/support/e2e/commands.ts
source_sha256: 9805c81e348cea7a15d0d192c4f25dc46af18e4083a5fdd8dea5bb76aa6fa520
context_sha256: 59818c1c293af5a08e0218d42b2e6e39c9f6ed9b0781a5e00c21bca42bb62503
generated_at: 2026-12-19T06:30:27.549072+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/commands.ts

## Purpose
Registers the project's custom Cypress commands for end-to-end specs and declares their types by augmenting Cypress's global `Chainable` interface. The commands cover restoring backend data to a named scenario, logging in and out, waiting for network idle, freezing the page for visual tests, accessibility checks, reading mailed emails, and skipping tests by profile. The same specs run against two profiles, "demo" (an in-memory backend) and "live" (a real backend), and these commands hide the differences between them.

## Key elements
- **Timeout constants**: `DEMO_RESET_TIMEOUT_MS` (30s), `APP_READY_TIMEOUT_MS` (15s) and `LIVE_RESET_TIMEOUT_MS` (60s). The live reset has the longest budget because it rebuilds the shop through several hundred real requests.
- **`restore(scenario?)`**: Puts the data back to a named scenario.
  - Demo profile: POSTs `/__test/restore`.
  - Live profile: runs the backend's restore command, which comes from `LIVE_RESET_COMMAND` in `.env`. Naming a scenario needs a `{scenario}` placeholder in that command, and it throws without one.
  - It also clears the browser HTTP cache (Chromium only).
  - Afterwards `cy.subjectId()` answers for the restored scenario.
- **`loginAs(role?)`**: Logs in through the real UI form, starting from `/en/login`.
- **`loginAsFast(role?)`**: Signs in with one `POST /account/login` and sets the `isAuth` hint cookie. The next `cy.visit()` restores the session from the refresh cookie. It is meant for sweeps that sign in once per persona.
- **`switchUser(role?)`**: Logs out and logs in as someone else in the same tab, with no reload. This exercises session-store and router-guard state handoff.
- **`trackNetwork()` / `settleNetwork()`**: Count API requests, then wait until none are in flight for two consecutive polls. Call `trackNetwork` before `cy.visit()`.
- **`freezeAnimations()`, `freezeForVisual(isoTime?)`, `compareSnapshot(name)`**: Support deterministic screenshots. They freeze the clock, animations, caret and dev overlay, then compare against baselines in a `__snapshots__` folder beside the spec. `compareSnapshot` creates the baseline if none exists.
- **`checkPageA11y(context?)`**: Runs axe. It fails only on `serious` and `critical` violations and logs the rest.
- **`skipUnlessLive()` / `skipUnlessDemo()` / `skipUnlessMailbox()`**: Skip a test depending on the profile. `skipUnlessMailbox` skips when the live profile has no `MAILPIT_URL`.
- **`emailTo(address, matches?)`**: Returns the newest `MailedEmail` for an address. In demo it reads `/__test/emails`, and in live it reads Mailpit's HTTP API. It fails the test when there is no email, and `matches` is an optional `MailFilter` for addresses that receive several mails.
- **`sentSubjects()`**: Lists the subjects of every email in the mailbox, newest first. It is used to assert that a mail was not sent.
- **`navigateTo(path)`, `navigateViaMenu('account' | 'admin', path)`, `logout()`**: Navigate by `href` (the nav bar is icon-only and translated) and end the session through the account menu.
- **`pickOption(activatorSelector, label)`**: Picks a Vuetify select or autocomplete option by ARIA role.
- A command that types the mailed 2FA code into a field is also declared. Its definition is cut off in the visible content.

## Relationships
- Imports `withScenario` from `scripts/e2e/reset-command`, which supports the live-profile restore command.
- Imports `parseMailpitMessage` and `MailedEmail` from `scripts/e2e/mail-message` to turn Mailpit responses into the shared email shape.
- Imports `isContractMismatch` from `scripts/e2e/contract-mismatch`.
- `MailFilter` is the type used by `emailTo`. The `scripts/e2e/mail-filters` neighbor is probably its source, but the visible imports don't show this.
- Imports `loadScenario` and `seedAccount` from `./scenario`, `answerChallengePage` from `./login-challenge`, `asStub` from `../stub`, and the `E2ERole` type from `../scenario-description`.
- The account specs (`password-reset`, `profile`, `registration`, `two-factor`), the users spec and the `ac*` journey specs under `tests/e2e/specs/journeys/` are the consumers. They call these commands for restore, login, mailbox reads and profile-based skipping.

## Notes
- `trackNetwork()` must run before `cy.visit()`, or the page's mount-time requests are missed.
- Live-only tests should open with `cy.skipUnlessLive()`. Tests that read mailed codes or links should open with `cy.skipUnlessMailbox()`, so the live run proves real SMTP delivery.
- `blank` is a scenario with no rows at all, so a spec that restores it must create whatever it asserts on.
- `loginAs` always does a fresh `cy.visit`, so it can't prove a same-tab handoff works. Use `switchUser` for that.
