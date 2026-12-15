---
source: tests/e2e/specs/journeys/ac5-changed-my-mind-about-my-email.cy.ts
generated_at: 2026-12-14T11:46:55.595285+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac5-changed-my-mind-about-my-email.cy.ts

## Purpose
A Cypress end-to-end journey (AC5) for an account with an unconfirmed email change. It checks three things:
- **Resend:** the user can ask for the mail again, and only the newest link counts.
- **Cancel:** cancelling kills every mailed link, and the old address still signs in.
- **Taken address:** an address someone else holds is refused in plain words.

It starts from the seeded `pendingEmail` persona and is tagged `// requires-module: account`.

## Key elements
- **`describe` / single `it`:** one long scenario, split into `cy.step(...)` stages. It visits `/en/profile`, reads the pending address from the notice, resends, hits the cooldown, resends again, cancels, signs in again, then tries a taken address.
- **`ADDRESS_PATTERN`:** a regex that pulls the pending address out of the notice text, so the address isn't hardcoded.
- **`PAST_THE_COOLDOWN_MS` (61s) / `COUNTDOWN_TIMEOUT_MS` (70s):** the server's resend cooldown plus a margin, and the wait limit for a live run.
- **`NOTICE_SUBJECT`:** the subject of the notice mailed to the old address ("Your email address is changing").
- **`RESEND`:** the selector for the resend button, `[data-test=pending-email-resend]`.
- **`pastTheCooldown()`:** on the demo backend it moves the clock and reloads the profile. When the `liveProfile` env flag is `true`, it waits for the button to become enabled instead.
- **`noticesSent()`:** counts mailbox subjects that contain `NOTICE_SUBJECT`, whoever received them.
- **`pressResend()`:** waits for the resend button to be enabled, then clicks it.
- **`confirmFromLink(link)`:** visits a mailed link and presses the confirm button.

## Relationships
- **`tests/support/e2e/commands.ts`:** supplies `expectMailTemplate`, which asserts the mail's template (`account.verify-request`), and `mailedLinkUrl`, which extracts the link from a mail.
- **`tests/support/e2e/steps.ts`:** supplies `carriesAnotherLink(firstLink)`. It is used as a mail matcher so the wait for the mail to the pending address picks up the second mail, the one with a different link.

## Notes
- Resend uses its own endpoint, `POST /account/email-change/resend`, because the backend ignores a PATCH that carries the address already parked. It mails the new address only, at most once a minute.
- The old address is told of the request once. The test checks that the notice count doesn't change after a resend.
- A press inside the cooldown is refused in words, not with a raw "Too Many" status. The test asserts this by checking that the error text is non-empty and doesn't contain "Too Many".
- The taken-address check likewise asserts the error doesn't contain "Conflict", and that no pending notice appears.
- After the restore, `beforeEach` visits `/en` twice, once before and once after.
- Copy-dependent bits are tied to the `en` locale.
- The test skips itself when there is no mailbox.
