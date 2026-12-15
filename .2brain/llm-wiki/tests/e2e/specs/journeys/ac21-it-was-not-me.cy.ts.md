---
source: tests/e2e/specs/journeys/ac21-it-was-not-me.cy.ts
source_sha256: b1141264b870cf5f4797f38816a39c7efcde1fe17467bee3e545e0d37f2a7086
context_sha256: c4a8f420ab89daa749483dd64d1a568fe90f00c8b802d2358728ea8945885d5b
generated_at: 2026-12-14T11:45:36.609028+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac21-it-was-not-me.cy.ts

## Purpose
Cypress end-to-end journey "AC21 · It was not me". It walks the account email-change undo flow. Someone with a stolen session changes the account's address, the old address is mailed an undo link, and that link restores the account both while the change is pending and after it was confirmed. The file is tagged `// requires-module: account` and needs a mailbox, so the test calls `cy.skipUnlessMailbox()`.

## Key elements
- **Constants** `FIRST`, `SECOND`, `THIEF`: the three target addresses.
  - `ONE_CHANGE_APART_MS` is 61 s, because the backend refuses two changes within a minute (`EMAIL_CHANGE_TOO_SOON`).
  - `NOTICE` is the template id `account.email-change-notice`.
- **`requestChangeTo(address)`**: visits `/en/profile`, types the new address, submits, and waits for the `pending-email-notice` to show it.
- **`newUndoLink(oldAddress, known)`**: waits for the newest notice mail to the old address whose link is not among `known`, asserts its template, and yields the mailed link.
- **`confirmLinkOf(address)`**: yields the link in the `account.verify-request` mail sent to the new address.
- **`spendUndo(link)` / `spendConfirm(link)`**: visit `/en` first, then the link, then click the undo or confirm button. Visiting home first matters because two links differing only in the `#token=` fragment would not reload the page.
- **The single `it`**: runs the whole story in order:
  1. Request a change to `FIRST`, then check the notice subject and that it names the new address.
  2. Request `SECOND` a minute later. The older undo link must now fail.
  3. Undo the pending change in a signed-in tab. That tab is logged out and the second device's refresh returns 401.
  4. Neither confirm link works any more, and the old address signs in with nothing pending.
  5. Request `THIEF` and confirm it. The old address can no longer log in, while the thief's device works (`/account` returns 200).
  6. Spend the undo after the confirm. The address returns to the seed address, the thief can't log in, and the thief's session gets 401.
  7. Spend the same undo link again. It errors and nothing changes.

## Relationships
- `tests/support/e2e/harness`: `loginDevice`, `refreshDevice` and `requestAsDevice` give second-device and thief sessions that call the API directly.
- `tests/support/e2e/commands`: `byTemplate`, `expectMailTemplate` and `mailedLinkUrl` filter and read mails.
- `tests/support/e2e/security-steps`: `letTimePass`, `loginDeviceWith` and `submitLoginForm`.
- `tests/support/e2e/steps`: `carriesAnotherLink` excludes already-seen links.
- `scripts/e2e/mail-message`: `mailMentions` checks that the notice mentions the new address.
- `scripts/e2e/mail-filters.ts` is a graph neighbor, but this file doesn't import it directly.

## Notes
- The seven-day undo-link expiry and the freed-address race are deliberately not covered here. Backend integration tests pin them, and a week-long time jump would end every session in the shard.
- `letTimePass` is needed because two changes must be a minute apart, and a live run actually waits it out.
- `beforeEach` visits `/en`, calls `cy.restore()`, then visits `/en` again.
