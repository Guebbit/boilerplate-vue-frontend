---
source: tests/support/e2e/commands.ts
source_sha256: 55c3bc80d939f221f06149f50245d4ee8a78e0b197db4281f9d073cc575e428a
context_sha256: 59818c1c293af5a08e0218d42b2e6e39c9f6ed9b0781a5e00c21bca42bb62503
generated_at: 2026-12-14T11:56:07.110216+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/commands.ts

## Purpose
Registers the project's custom Cypress commands for end-to-end specs and declares their types by augmenting `Cypress.Chainable`. The commands cover restoring backend data, signing in, waiting for the network, freezing the page for visual tests, accessibility checks, reading mailed emails, navigating the app bar, and skipping tests by profile. The aim is for specs to run unchanged against either the **demo** profile (in-memory backend) or the **live** profile (real backend).

## Key elements
- **Timeout constants**: `DEMO_RESET_TIMEOUT_MS` (30s), `APP_READY_TIMEOUT_MS` (15s), and `LIVE_RESET_TIMEOUT_MS` (60s). A live reset rebuilds the shop by driving several hundred real requests through the backend.
- **`restore(scenario?)`**:
  - Demo profile: POSTs `/__test/restore`.
  - Live profile: runs the backend's restore command. This needs `LIVE_RESET_COMMAND` in `.env`, plus a `{scenario}` placeholder to name a scenario.
  - Also empties the browser HTTP cache (Chromium only).
  - Afterwards `cy.subjectId()` answers for the restored scenario. The `blank` scenario has no rows.
- **Sign-in and session**:
  - `loginAs(role?)` logs in through the real login UI.
  - `loginAsFast(role?)` makes one `POST /account/login` and sets the `isAuth` hint cookie. The next `cy.visit()` restores the session from the refresh cookie.
  - `switchUser(role?)` logs out and logs in as another user in the same tab, without a reload.
  - `logout()` ends the session through the account menu.
- **Network and page stability**:
  - `trackNetwork()` must be called before `cy.visit()`.
  - `settleNetwork()` waits until no tracked API request is in flight for two consecutive polls.
  - `freezeAnimations()` removes transitions and animations.
- **Visual and accessibility**:
  - `freezeForVisual(isoTime?)` freezes the clock, animations, caret and dev overlay.
  - `compareSnapshot(name)` compares against a baseline in the `__snapshots__` folder beside the spec, and creates the baseline if none exists.
  - `checkPageA11y(context?)` runs axe and fails only on `serious` or `critical` violations.
- **Profile gating**: `skipUnlessLive()`, `skipUnlessDemo()` and `skipUnlessMailbox()`. The last skips when the live profile has no `MAILPIT_URL`.
- **Mail**:
  - `emailTo(address, matches?)` returns the newest `MailedEmail` for an address. In demo it reads `/__test/emails`. In live it reads Mailpit's HTTP API. It fails if there is none, and an optional `MailFilter` keeps looking until an email passes it.
  - `sentSubjects()` lists every subject in the mailbox, newest first. It is for asserting that a mail was not sent.
  - A command that types the mailed 2FA code into a field named by a selector is declared. Its signature is cut off in the visible content.
- **Navigation and UI**:
  - `navigateTo(path)` follows a desktop app-bar entry by its `href`, because the bar is icon-only and labels are translated.
  - `navigateViaMenu('account' | 'admin', path)` follows an entry in one of the app bar's menus.
  - `pickOption(activatorSelector, label)` picks an option from a Vuetify select or autocomplete by ARIA role.

## Relationships
- Imports `loadScenario` and `seedAccount` from `./scenario`, and `answerChallengePage` from `./login-challenge`.
- Imports `E2ERole` from `../scenario-description` and `asStub` from `../stub`.
- Uses `withScenario` from `scripts/e2e/reset-command` for the live restore command.
- Uses `parseMailpitMessage` and `MailedEmail` from `scripts/e2e/mail-message` to turn Mailpit responses into the demo outbox's shape. The `MailFilter` type used by `emailTo` is also part of the mail-reading helpers; `scripts/e2e/mail-filters` is a neighbor.
- Uses `isContractMismatch` from `scripts/e2e/contract-mismatch`.
- Imports the `axe-core` types for `checkPageA11y`.
- Used by the specs listed as graph neighbors:
  - the account specs: password-reset, profile, registration and two-factor
  - the users spec
  - the journey specs ac1, ac2, ac13, ac16, ac20 and ac21

## Notes
- Call `trackNetwork()` before `cy.visit()`. An intercept registered after navigation misses the requests the page fires on mount.
- `loginAs` always starts with a fresh `cy.visit`, so it does not prove same-tab handoffs. Use `switchUser` for that.
- Specs that read mailed codes or links should start with `cy.skipUnlessMailbox()`. They run in both profiles when a mailbox exists.
- `restore('blank')` leaves no rows, so a spec must create whatever it asserts on.
