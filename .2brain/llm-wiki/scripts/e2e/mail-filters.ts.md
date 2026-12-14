---
source: scripts/e2e/mail-filters.ts
source_sha256: 1f07331a28729eb3bda052316451c82993278babe3c38cf7b45e3b482a7c90de
context_sha256: c8a1493a461c0405f4d7784c98e5b52fddb98329483b6ad750a6342845b35964
generated_at: 2026-12-14T07:48:08.709872+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/mail-filters.ts

## Purpose
Provides predicate factories used as `matches` arguments to pick which of an address's emails a spec means. The demo outbox records the template name and locale of each send, while a live SMTP inbox only has the rendered message. Each matcher therefore defines what it does when the email lacks that metadata, so the same spec runs on both profiles. The file is pure and lives outside `tests/support/e2e/` so unit tests can cover it without a browser.

## Key elements
- `byTemplate(name, liveSubject?)` — if the email has a `template`, matches when it equals `name`. Otherwise (live inbox) matches when `liveSubject` is omitted or the subject includes it.
- `inLocale(tag, liveSubject?)` — if the email has a `locale`, matches when it equals `tag`. Otherwise matches when `liveSubject` is omitted or the subject includes it.
- `mailAbout(subject, reference)` — matches when the subject contains `subject` (case-insensitive) and `mailMentions(email, reference)` is true. Works the same on both profiles.

## Relationships
- `scripts/e2e/mail-message.ts` — supplies the `MailedEmail` type (`template`, `locale`, `subject`) and the `mailMentions` helper used by `mailAbout`.
- `tests/support/e2e/commands.ts` — the Cypress commands layer; this is the support code where the matchers are meant to be used.
- `tests/unit/scripts/e2e/mail-filters.spec.ts` — unit spec that pins these matching rules.

## Notes
- Without `liveSubject`, `byTemplate` and `inLocale` match every live email, so they are only as strict as the other filters in the spec. Pass `liveSubject` when the mail itself is the proof, since the inbox may hold other mail to the same address.
- `byTemplate` deliberately matches template-less emails. The template check falls to the subject elsewhere (`expectMailTemplate`), and rejecting live emails would hide the one the spec waits for.
- `mailAbout` does not depend on template keys, so it survives a sender or template moving between modules.
- The `subject` passed to `mailAbout` must be in the language the mail was sent in. The `inLocale` `liveSubject` must be in the target language.
