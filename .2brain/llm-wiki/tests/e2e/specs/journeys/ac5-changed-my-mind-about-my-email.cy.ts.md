---
source: tests/e2e/specs/journeys/ac5-changed-my-mind-about-my-email.cy.ts
source_sha256: 6006853189f616132cf3f28e9b7467987987fe8472562a189a41e6eb961a8e17
context_sha256: 9948f77ac4417fa50845b086776789aee720e65f0c2c734610b50a2c75a98f99
generated_at: 2026-12-19T06:29:02.788954+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac5-changed-my-mind-about-my-email.cy.ts

## Purpose
A Cypress end-to-end journey (AC5) for an account with an unconfirmed email change. It checks that the user can resend the confirmation mail, and that only the newest link works. It also checks that cancelling kills every mailed link while the old address still signs in. Finally, it checks that an address held by someone else is refused with a plain-language error. The file is tagged `// requires-module: account`. It starts from the seeded `pendingEmail` persona, so the pending state is not typed in during the test.

## Key elements
- **`ADDRESS_PATTERN`**: regex that pulls the pending address out of the notice text, so the address isn't hard-coded.
- **`PAST_THE_COOLDOWN_MS` / `COUNTDOWN_TIMEOUT_MS`**: 61 s to move the demo clock past the resend cooldown, and 70 s to wait for the button's own countdown on a live run.
- **`NOTICE_SUBJECT`**: the English subject of the notice mailed to the old address ("Your email address is changing").
- **`RESEND`**: selector for `[data-test=pending-email-resend]`.
- **`pastTheCooldown()`**: reads the `liveProfile` env value. On the demo backend it moves the clock and reloads `/en/profile`. On a live backend it waits for the resend button to become enabled.
- **`noticesSent()`**: counts mailbox subjects that contain `NOTICE_SUBJECT`.
- **`pressResend()`**: waits for the resend button to be enabled, then clicks it.
- **`confirmFromLink(link)`**: visits a mailed link and presses the confirm button.
- **The single `it` test** walks through these steps in order:
  1. The profile notice names the pending address.
  2. Resend mails only the new address (template `account.verify-request`). The count of old-address notices doesn't change.
  3. The button is disabled and shows "Resend in".
  4. A press inside the cooldown after a reload shows an error, which isn't the raw "Too Many" text, and the countdown restarts.
  5. After the cooldown, a second resend produces a new link, and the first link now fails to confirm.
  6. Cancel removes the notice, and the newest link also fails.
  7. After logout and login, the old address is still the account's email and no notice shows.
  8. Typing the `editor` account's email is refused with a non-"Conflict" error, and nothing is parked.

## Relationships
- From `tests/support/e2e/commands.ts` it imports `expectMailTemplate` (asserts the mail's template) and `mailedLinkUrl` (extracts the link from a mail).
- From `tests/support/e2e/steps.ts` it imports `carriesAnotherLink(firstLink)`. This is used as a filter so the wait for the new address's mail only matches a mail whose link differs from the first one.

## Notes
- Resend uses its own endpoint, `POST /account/email-change/resend`, because the backend ignores a PATCH that carries the already-parked address. The new address gets one send per minute, and the old address is told only once.
- The test skips itself when no mailbox is available.
- A reload loses the browser's countdown, which is how the test reaches the server's 429 refusal. The UI shows the refusal as words and counts down the 429's `retryAfter`.
- On a live backend (`liveProfile === true`) the cooldown can't be skipped, so the test waits up to 70 s. This makes live runs slow.
- `beforeEach` visits `/en`, restores state, then visits `/en` again.
