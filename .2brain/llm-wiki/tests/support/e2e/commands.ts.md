---
source: tests/support/e2e/commands.ts
source_sha256: c7d99a9b19d6d74700ff78506b834705f5a84b8726713174f64472879782d293
context_sha256: fcbef724ab47ae4ad8bc31ceaea9233c3a0e99d099e65f1709f8cb24fe592084
generated_at: 2026-12-29T05:14:26.868394+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/commands.ts

## Purpose
Registers the project's custom Cypress commands for end-to-end specs and declares their types by augmenting Cypress's global `Chainable` interface. The commands cover resetting backend data, signing in, waiting for network idle, visual and accessibility checks, reading mailed emails, navigating the app bar, and skipping tests by profile (demo or live). Specs get one shared vocabulary that works against either backend profile.

## Key elements
- **Timeout constants**: `DEMO_RESET_TIMEOUT_MS` (30s), `APP_READY_TIMEOUT_MS` (15s) and `LIVE_RESET_TIMEOUT_MS` (60s). The live reset shells out to the backend, which builds the shop through several hundred real requests.
- **`declare global { namespace Cypress { interface Chainable } }`**: the typed signatures for every custom command below.
- **Data and session commands**
  - `restore(scenario?)`: resets data to a named scenario. The demo profile POSTs `/__test/restore`. The live profile runs the backend's restore command (`LIVE_RESET_COMMAND` in `.env`, with an optional `{scenario}` placeholder). It also clears the Chromium HTTP cache.
  - `loginAs(role?)`: signs in through the real key screen with the admin key the backend published.
  - `loginAsFast(role?)`: puts the key in `sessionStorage` before the app loads. It is meant for sweeps, not for journeys about signing in.
  - `switchUser(role?)`: logs in again in the same tab, via the nav bar login link and key screen, with no reload.
  - `logout()`: drops the held key and reloads the page.
  - `throughFreshPage(leave)`: runs an action that ends the page, then waits for the new page to boot.
- **Network and stability commands**
  - `trackNetwork()`: counts API requests. Call it before `cy.visit()`.
  - `settleNetwork()`: waits until no tracked request is in flight for two consecutive polls.
  - `freezeAnimations()`: removes transitions and animations.
  - `freezeForVisual(isoTime?)`: freezes the clock, animations, caret and dev-server overlay.
  - `compareSnapshot(name)`: screenshots the viewport and compares it with the baseline in the `__snapshots__` folder beside the spec. It creates the baseline if none exists.
  - `checkPageA11y(context?)`: runs axe. It fails only on `serious` or `critical` violations and logs the rest.
- **Profile gating**: `skipUnlessLive()`, `skipUnlessDemo()` and `skipUnlessMailbox()`. The last skips when the live profile has no `MAILPIT_URL`.
- **Mail commands**
  - `emailTo(address, matches?)`: returns the newest `MailedEmail` for an address. It reads the demo `/__test/emails` outbox, or Mailpit in the live profile. It fails the test if there is none.
  - `sentSubjects()`: lists every subject in the mailbox, newest first, for asserting that a mail was not sent.
  - `typeMailedTwoFactorCod…`: types a mailed 2FA code into a field. The declaration is cut off in the visible content.
- **UI helpers**
  - `navigateTo(path)`: follows a main-nav entry by its `href`, because the bar is icon-only and labels are translated.
  - `navigateViaMenu('account' | 'admin', path)`: follows an entry in the account or admin menu.
  - `pickOption(activatorSelector, label)`: picks an option in a Vuetify select or autocomplete overlay by ARIA role.

## Relationships
- Imports `E2ERole` from `tests/support/scenario-description.ts`.
- Imports `adminKeyFor` and `loadScenario` from `./scenario`, which supply the scenario description and admin key for sign-in and restore.
- Imports `withScenario` from `scripts/e2e/reset-command.ts`, which supports the live-profile restore command.
- Imports `asStub` from `tests/support/stub.ts`.
- Imports `parseMailpitMessage` and the `MailedEmail` type from `scripts/e2e/mail-message.ts`. This turns Mailpit messages into the same shape as demo outbox emails.
- Imports `isContractMismatch` from `scripts/e2e/contract-mismatch.ts`.
- Imports the `axe-core` types for `checkPageA11y`.
- `emailTo`'s `matches` parameter is typed as `MailFilter`, which is likely related to `scripts/e2e/mail-filters.ts`. The import is not visible in the shown portion.
- `a11y-sweep.ts`, `layout-checks.ts`, `touch.ts` and `e2e.ts` are graph neighbors. The shown portion does not reveal how they connect to this file.

## Notes
- Call `trackNetwork()` before `cy.visit()`. An intercept registered after navigation misses the requests the page makes on mount.
- `cy.restore('blank')` leaves no rows, so a spec that uses it must create whatever it asserts on.
- Live-only and mailbox-dependent specs should open their `it()` with `cy.skipUnlessLive()` or `cy.skipUnlessMailbox()`. The test is then reported as skipped instead of passing falsely.
- Admin is the only role this tier has, so the `role` parameters all default to it.
- The `eslint-disable` on the `Cypress` namespace is intentional. It is Cypress's own typing contract for custom commands.
