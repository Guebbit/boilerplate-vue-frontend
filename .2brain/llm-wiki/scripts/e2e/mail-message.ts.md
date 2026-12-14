---
source: scripts/e2e/mail-message.ts
source_sha256: e768c869624bc2200b7c0727c516df00541003a14cf598430df02380f7b28a10
context_sha256: c02d913d7b863b3ce387bcceca9db6de4680fe5342491923df61edccc19b5403
generated_at: 2026-12-14T07:48:16.313869+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/mail-message.ts

## Purpose
Converts an email fetched from Mailpit (the SMTP inbox used in CI against a live backend) into the same shape the e2e specs already use for the demo backend's outbox. This lets one spec run against both profiles without caring which one produced the email. The module is pure and kept outside `tests/support/e2e/` so unit tests can cover the parsing without a browser.

## Key elements
- `MailedEmail` (interface): the outbox-shaped email. Fields are `to`, `subject`, optional `template`, `locale` (demo-only), `token`, `lines`, `text`, `links` and `attachments` (file names only).
- `MailpitMessage` (interface): the subset of Mailpit's `GET /api/v1/message/{ID}` response that is read: `HTML`, `Text`, `Subject`, and optional `Attachments[].FileName`.
- `parseMailpitMessage(to, message)`: builds a `MailedEmail`.
  - `text` is Mailpit's `Text`, or the visible text stripped from the HTML if `Text` is empty.
  - A standalone six-digit number in `text` becomes a `code: <digits>` line.
  - The first link containing `#token=` becomes a `linkUrl: <url>` line. Its token is URL-decoded into `token`.
  - `links` lists every `href` in the HTML, with `&amp;` decoded.
  - `attachments` is only set when the message has some.
- `mailMentions(email, needle)`: returns true if `needle` appears in the email's `lines`, `links`, `text` or `subject`. The comparison ignores whitespace and case, so it works for both inbox bodies and outbox `key: value` lines.
- Internal helpers: `CODE_PATTERN`, `HREF_PATTERN`, `visibleText` (drops `<style>` blocks and tags, decodes `&amp;`, folds whitespace), `actionLink`, and `squash`.

## Relationships
- `tests/support/e2e/commands.ts`: holds the Cypress commands that fetch from Mailpit. The module header says the fetching lives there, and the parsing and matching live here.
- `tests/unit/scripts/e2e/mail-message.spec.ts`: the unit spec that pins this parsing without a browser.
- `scripts/e2e/mail-filters.ts`: listed as a graph neighbor, but the file content shows no direct interaction.

## Notes
- The six-digit code pattern needs the digits to stand alone, with whitespace or a line boundary on each side.
- `visibleText` only decodes `&amp;`, not other HTML entities.
- `template` and `locale` are never set by `parseMailpitMessage`, because an SMTP inbox doesn't know them.
- `lines` is always present, but is empty when neither a code nor a token link is found.
- `mailMentions` removes all whitespace and lowercases both sides, so it can match across word breaks, which makes it a loose match.
