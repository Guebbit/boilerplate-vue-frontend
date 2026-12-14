---
source: tests/unit/scripts/e2e/mail-message.spec.ts
source_sha256: 70a7c89977ae0944144d4faa23f34ae111990b62e37ec15bc71563cfd5a55abc
context_sha256: 4588c466eb8a10f64ef73534979c8579f2c2259481d267928daf77059d6f7479
generated_at: 2026-12-14T09:18:16.881256+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/mail-message.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/mail-message.ts`. They check that a rendered email, read back from Mailpit, is converted into the outbox shape the e2e specs use. The two things a flow needs must survive the HTML round trip: the six-digit code a person would type, and the exact link they would click, token included.

## Key elements
- **`parseMailpitMessage` tests**
  - A code in an HTML body is lifted out as `lines: ['code: 482913']`.
  - A mailed link is kept whole as `linkUrl: …`. Its URL-encoded token is decoded into `email.token` (`abc%2Fdef` becomes `abc/def`). Other links, such as `https://shop.test/`, are not reported as `linkUrl`.
  - When the sender supplied a plain-text `Text` body, it is preferred over `HTML`.
  - A message with no code or link gives empty `lines` and an undefined `token`.
  - Attachment file names are listed in `attachments`, and the visible text is kept in `text`.
  - Every link goes into `links`, with HTML entities decoded (`&amp;` becomes `&`).
  - When `Attachments` is empty, the result has no `attachments` property at all.
- **`mailMentions` tests**
  - It finds a needle in an inbox-shaped mail (`text`) and in an outbox-shaped mail (`lines`).
  - Whitespace is ignored, so `'TRK-4 27'` matches `'TRK-42 7'`.
  - It returns `false` when the needle is absent.

## Relationships
Imports `parseMailpitMessage` and `mailMentions` from `scripts/e2e/mail-message.ts`, the only module under test. The tests call them directly with hand-built Mailpit-style objects (`Subject`, `Text`, `HTML`, optional `Attachments`) and make no network calls.

## Notes
- `mailMentions` takes both shapes: inbox mails (`{ to, subject, text }`) and outbox mails (`{ to, subject, lines }`).
- `mailMentions` can tell mails apart by the page they point at, for example `/orders/abc123`, because links are kept in full.
