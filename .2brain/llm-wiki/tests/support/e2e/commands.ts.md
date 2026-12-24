---
source: tests/support/e2e/commands.ts
source_sha256: ad66f7ceb9f3864ebb5ab30b8da99875589414d2b17793395af6f8e1a4d8596a
context_sha256: fcbef724ab47ae4ad8bc31ceaea9233c3a0e99d099e65f1709f8cb24fe592084
generated_at: 2026-12-24T23:25:09.422979+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/commands.ts

## Purpose
Registers the project's custom Cypress commands for end-to-end specs. It also augments Cypress's global `Chainable` type so the commands are typed. The commands cover restoring backend data, signing in, waiting for the network to settle, visual and a11y checks, profile-based skipping, reading mailed emails, and app navigation. They let the same specs run against both the "demo" and "live" backend profiles.

## Key elements
- **Timeout constants**: `DEMO_RESET_TIMEOUT_MS` (30s), `APP_READY_TIMEOUT_MS` (15s) and `LIVE_RESET_TIMEOUT_MS` (60s). The live reset shells out to the backend and rebuilds the shop through real requests.
- **`declare global { namespace Cypress { interface Chainable } }`**: the typings for every custom command. The commands visible in this excerpt are:
  - **Data restore**
    - `restore(scenario?)`:
      - Demo profile: POSTs `/__test/restore` to the in-memory backend.
      - Live profile: runs the backend's restore command from `LIVE_RESET_COMMAND` in `.env`. A named scenario needs a `{scenario}` placeholder in that command. With no command, nothing is restored.
      - Both profiles clear the browser HTTP cache (Chromium only).
  - **Auth**
    - `loginAs(role?)`: signs in through the real key-screen UI with the admin key.
    - `loginAsFast(role?)`: puts the key in `sessionStorage` before the app loads.
    - `switchUser(role?)`: logs out and back in within the same tab, with no reload.
    - `logout()`: drops the held key and reloads the page.
  - **Network and stability**
    - `trackNetwork()`: counts API requests. Call it before `cy.visit()`.
    - `settleNetwork()`: waits until no tracked request is in flight for two consecutive polls.
    - `freezeAnimations()`: removes transitions and animations from the page.
  - **Visual and a11y**
    - `freezeForVisual(isoTime?)`: freezes the clock, animations, caret and dev-server overlay.
    - `compareSnapshot(name)`: compares a viewport screenshot against the baseline in `__snapshots__` beside the spec, and creates the baseline if none exists.
    - `checkPageA11y(context?)`: runs axe. It fails only on `serious` or `critical` violations and logs the rest.
  - **Profile gating**
    - `skipUnlessLive()`, `skipUnlessDemo()` and `skipUnlessMailbox()`: skip the current test when the profile or mailbox requirement isn't met.
  - **Mail**
    - `emailTo(address, matches?)`: returns the newest email to an address as a `MailedEmail`. It reads the demo outbox `/__test/emails` or live Mailpit, and fails if there is none.
    - `sentSubjects()`: lists the subjects in the mailbox, for asserting that a mail was not sent.
    - `typeMailedTwoFactorCode(address, selector)`: reads the mailed 2FA code and types it into the field.
  - **Navigation and UI**
    - `navigateTo(path)`: follows a main-nav entry by `href`.
    - `navigateViaMenu('account' | 'admin', path)`: follows an entry in one of the app bar menus.
    - `pickOption(activatorSelector, label)`: picks an option in a Vuetify select or autocomplete by ARIA role.
  - **Email 2FA setup**: there is also a command that arms email as a second factor through the profile UI. The visible content cuts off before its details.
- The implementations are not in the visible excerpt.

## Relationships
- `./scenario` supplies `adminKeyFor` and `loadScenario`, used for admin keys and the restored scenario description.
- `../../../scripts/e2e/reset-command` supplies `withScenario`, for the live restore command.
- `../../../scripts/e2e/mail-message` supplies `parseMailpitMessage` and the `MailedEmail` type, which normalise Mailpit responses into the demo outbox shape.
- `../../../scripts/e2e/contract-mismatch` supplies `isContractMismatch`.
- `../scenario-description` supplies the `E2ERole` type.
- `../stub` supplies `asStub`.
- `axe-core` is imported as a type for the a11y command.
- `mail-filters.ts` is likely the source of the `MailFilter` type used by `emailTo`.
- `a11y-sweep.ts`, `layout-checks.ts`, `touch.ts` and `e2e.ts` are graph neighbors. The visible excerpt doesn't show how they interact with this file.

## Notes
- `trackNetwork()` must be called before `cy.visit()`. An intercept registered after navigation misses the requests the page fires on mount.
- Commands are written to work in both profiles. The `skipUnless*` commands report a test as skipped instead of faking a pass.
- `restore('blank')` leaves no rows, so a spec that restores it must create whatever it asserts on.
- Navigation commands use link `href`s instead of labels, because the nav is icon-only and its labels are translated.
