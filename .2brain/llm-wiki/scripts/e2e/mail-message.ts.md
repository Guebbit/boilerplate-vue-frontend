---
source: scripts/e2e/mail-message.ts
source_sha256: e768c869624bc2200b7c0727c516df00541003a14cf598430df02380f7b28a10
context_sha256: 0baf6c872cf89be4f7535b7be1851904dbab3131f765faa536de11ef273cda40
generated_at: 2026-12-14T09:35:56.245048+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/mail-message.ts

## Purpose
Converts a message fetched from Mailpit (the SMTP inbox used in CI with a live backend) into the same shape the demo backend's outbox already provides: `lines` (`code: …`, `linkUrl: …`) and a `token`. This lets one e2e spec run against both profiles. The module is pure and lives outside `tests/support/e2e/` so the unit suite can test the parsing without a browser.

## Key elements
- `MailedEmail` (interface): one received email in the demo outbox's shape. It has `to`, `subject`, and optional `template`, `locale`, `token`, `lines`, `text`, `links` and `attachments`. Only the demo profile knows `template` and `locale`. Inbox messages fill `text` and `links`, while the outbox fills `lines`.
- `MailpitMessage` (interface): the Mailpit fields this module reads, from `GET /api/v1/message/{ID}`: `HTML`, `Text`, `Subject` and optional `Attachments[].FileName`.
- `parseMailpitMessage(to, message)`: builds a `MailedEmail`.
  - Text is `message.Text`, or the visible text of the HTML if `Text` is empty.
  - A code is a standalone six-digit number in that text, emitted as `code: <digits>`.
  - `linkUrl` is the first `href` containing `#token=`, with `&amp;` decoded.
  - `token` is taken from that link's `#token=` value and URI-decoded.
  - `links` holds every `href` in the HTML.
  - `attachments` holds file names only, and is omitted when there are none.
- `mailMentions(email, needle)`: returns whether `needle` appears in the email's `lines`, `links`, `text` or `subject`. Comparison ignores whitespace and case, so a spec can ask the same question of an inbox message or an outbox record.
- Internal helpers: `CODE_PATTERN`, `HREF_PATTERN`, `visibleText` (drops `<style>` blocks and tags, decodes `&amp;`, folds whitespace), `actionLink` and `squash`.

## Relationships
- `tests/support/e2e/commands.ts` holds the Cypress commands that fetch from Mailpit. The header comment says this module is where the fetched message gets parsed.
- `scripts/e2e/mail-filters.ts`, `tests/support/e2e/steps.ts` and the journey specs (`ac2-authenticator-app`, `ac21-it-was-not-me`, `ac22-i-disconnected-the-provider`, `in1-a-key-does-what-it-was-given`) are graph neighbors of this module. They work with the resulting email shape.
- `tests/unit/scripts/e2e/mail-message.spec.ts` unit-tests the parsing.

## Notes
- `visibleText` decodes only `&amp;`, even though its doc comment says "the few entities EJS escapes". Other entities stay encoded in `text`.
- `CODE_PATTERN` matches only six digits surrounded by whitespace or the string boundaries, so digits embedded in other text are not treated as a code.
- `template` and `locale` are never set by `parseMailpitMessage`.
