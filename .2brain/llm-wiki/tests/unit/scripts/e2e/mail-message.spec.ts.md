---
source: tests/unit/scripts/e2e/mail-message.spec.ts
source_sha256: 70a7c89977ae0944144d4faa23f34ae111990b62e37ec15bc71563cfd5a55abc
context_sha256: 4588c466eb8a10f64ef73534979c8579f2c2259481d267928daf77059d6f7479
generated_at: 2026-12-14T12:34:16.926906+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/mail-message.spec.ts

## Purpose
Vitest unit spec for `scripts/e2e/mail-message.ts`. It checks that a rendered Mailpit email, read back into the outbox shape the e2e specs use, keeps the two things a flow needs: the six-digit code a person would type and the exact link they would click, token included.

## Key elements
- **`parseMailpitMessage` — core extraction**
  - A code in the HTML body becomes `lines: ['code: 482913']`.
  - The mailed link is kept whole, including its URL-encoded fragment. The token is decoded (`abc%2Fdef` → `abc/def`) into `email.token`. The unrelated `https://shop.test/` link is not reported as the link line.
  - A plain-text body is preferred over HTML when the sender provided one.
  - A message with no code or link gives `lines: []` and `token` undefined. The order number `2026-000001` is not mistaken for a code.
- **`parseMailpitMessage` — attachments and text**
  - `attachments` lists the `FileName` values.
  - `text` holds the visible body text.
  - `links` keeps every link, with HTML entities decoded (`&amp;` → `&`).
  - An empty `Attachments` array leaves out the `attachments` key entirely.
- **`mailMentions(email, needle)`**
  - Matches against an inbox-shaped email (`text`) and an outbox-shaped one (`lines`).
  - Whitespace is ignored, so `'TRK-4 27'` matches `'TRK-42 7'`.
  - It returns false when the needle is absent.

## Relationships
Imports `parseMailpitMessage` and `mailMentions` from `scripts/e2e/mail-message.ts`, the only module under test. The spec passes hand-built Mailpit-style objects (`Subject`, `Text`, `HTML`, optional `Attachments`) and does not use a real Mailpit server.

## Notes
- The code is exposed as a `code: <digits>` line and the link as a `linkUrl: <url>` line, in the same format as the outbox `lines`.
- `mailMentions` works on both shapes: the inbox shape (`to`, `subject`, `text`) and the outbox shape (`to`, `subject`, `lines`).
