---
source: scripts/e2e/mail-filters.ts
source_sha256: 1f07331a28729eb3bda052316451c82993278babe3c38cf7b45e3b482a7c90de
context_sha256: a131b3f5893ad745130f14c7b918b3ae17df58eed246f78fe67ddee0b454280e
generated_at: 2026-12-29T05:47:47.756153+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/mail-filters.ts

## Purpose
Provides matcher factories for `cy.emailTo(address, matches)`, which pick out the email a spec means from those sent to an address. The demo outbox records each send's template and language. A live SMTP inbox records neither, only the rendered message. Each matcher therefore defines what it does when that data is missing, so one spec runs on both profiles. The file is pure and sits outside `tests/support/e2e/`, so unit tests can cover the rules without a browser.

## Key elements
- `byTemplate(name, liveSubject?)` matches on the outbox template name when `email.template` is present. If the email has no template, it matches when `liveSubject` is omitted or the subject contains it.
- `inLocale(tag, liveSubject?)` matches on `email.locale` when present. Otherwise it falls back to the same `liveSubject` subject check.
- `mailAbout(subject, reference)` matches when the subject contains `subject` (case-insensitive) and `mailMentions(email, reference)` is true. It works the same on both profiles and survives a sender or template moving between modules.

## Relationships
- Imports `mailMentions` and the `MailedEmail` type from `scripts/e2e/mail-message.ts`.
- `tests/support/e2e/commands.ts` (the `cy.emailTo` command) and the listed Cypress specs (account profile, personal tokens, users, and the `ac*`/`in1` journey specs) use these matchers to select emails.

## Notes
- `byTemplate` with no `liveSubject` matches every live email. Pass `liveSubject` whenever the mail is the proof, because the inbox may hold other mail to the same address.
- `inLocale` without `liveSubject` matches every live email, so it is only as strict as the spec's other filters.
- The template check on live mail falls to the subject elsewhere (`expectMailTemplate`).
