---
source: scripts/e2e/mail-message.ts
source_sha256: e768c869624bc2200b7c0727c516df00541003a14cf598430df02380f7b28a10
context_sha256: a06e511125d8ad0d8a3103e4607fe8a5de86b2aa124c78e1ac3ba3433539d0d9
generated_at: 2026-12-29T05:47:57.209266+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/mail-message.ts

## Purpose
Converts a rendered email fetched from Mailpit (the SMTP inbox used in CI) into the same shape the e2e specs already use for the demo backend's outbox (`lines` and `token`). This lets one spec run against both the demo and live profiles. It is pure code with no Cypress or browser dependency, so unit tests can cover the parsing directly. The Cypress commands that fetch from Mailpit live in `tests/support/e2e/commands.ts`.

## Key elements
- **`MailedEmail`** (interface): one received email in outbox shape. Fields:
  - Always present: `to`, `subject`.
  - Optional: `template` and `locale` (demo profile only), `token`, `lines`, `text`, `links`, `attachments` (file names only).
- **`MailpitMessage`** (interface): the Mailpit fields this module reads: `HTML`, `Text`, `Subject`, and optional `Attachments[].FileName`.
- **`parseMailpitMessage(to, message)`**: builds a `MailedEmail`.
  - `text` is `message.Text`, or the visible text of the HTML when `Text` is empty.
  - A 6-digit code standing alone in `text` becomes `code: <digits>`.
  - The first `href` containing `#token=` becomes `linkUrl: <url>`, with `&amp;` decoded.
  - `token` is taken from that link and passed through `decodeURIComponent`. It is only set when a token is found.
  - `links` holds every `href` in the HTML.
  - `attachments` is only set when there is at least one.
- **`mailMentions(email, needle)`**: returns true if `needle` appears in the email's `lines`, `links`, `text` or `subject`. The comparison ignores whitespace and case.
- Internal helpers: `CODE_PATTERN`, `HREF_PATTERN`, `visibleText` (drops `<style>` blocks and tags, decodes `&amp;`, folds whitespace), `actionLink`, `squash`.

## Relationships
- `tests/unit/scripts/e2e/mail-message.spec.ts` is the unit suite that pins this parsing.
- `tests/support/e2e/commands.ts` holds the Cypress commands that fetch from Mailpit. The header comment says they live there, so they are the natural callers of `parseMailpitMessage`. The same comment states the design intent that specs not need to know which backend they run against.
- The journey specs (`ac2`, `ac16`, `ac21`, `ac22`, `ac27`, `in1`), `personal-tokens.cy.ts` and `tests/support/e2e/steps.ts` are listed as dependents. They consume the `MailedEmail` shape, and `mailMentions` is the check meant for specs to share across profiles.
- `scripts/e2e/mail-filters.ts` is a neighbor in the graph. No interaction is visible in this file.

## Notes
- The HTML-to-text step is deliberately simple. It decodes only `&amp;` and strips tags with a regex, so other entities are left as they are.
- `CODE_PATTERN` matches only exactly six digits delimited by whitespace or the string boundary, so digits embedded in other text are ignored.
- `lines` is always an array and can be empty. `token`, `attachments`, `template` and `locale` are omitted rather than set to empty values.
- `mailMentions` strips all whitespace before comparing, so it can match across word boundaries.
