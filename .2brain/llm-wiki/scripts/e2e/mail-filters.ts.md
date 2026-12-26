---
source: scripts/e2e/mail-filters.ts
source_sha256: 1f07331a28729eb3bda052316451c82993278babe3c38cf7b45e3b482a7c90de
context_sha256: fd317395fc68d8e2ae76851db5be4a39fadf0d7b5770a70e2e843a7f9ae0d8ed
generated_at: 2026-12-24T23:25:50.668289+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/mail-filters.ts

## Purpose
Provides predicate matchers for `cy.emailTo(address, matches)`, which pick out the email a spec means from an address's mail. The demo outbox records each send's template and language, but a live SMTP inbox records only the rendered message. Each matcher therefore defines what it does when that metadata is missing, so one spec runs on both profiles. The file is pure and sits outside `tests/support/e2e/` so the unit suite can test it without a browser.

## Key elements
- `byTemplate(name, liveSubject?)` matches an email rendered from one outbox template.
  - If the email has a `template`, it must equal `name`.
  - If not (live inbox), it matches when `liveSubject` is omitted, or when the subject includes `liveSubject`.
- `inLocale(tag, liveSubject?)` matches an email sent in one language.
  - If the email has a `locale`, it must equal `tag`.
  - If not, it matches when `liveSubject` is omitted, or when the subject contains that fragment of the translated subject.
- `mailAbout(subject, reference)` matches the email about one record.
  - The subject must contain `subject` (case-insensitive).
  - The email must also mention `reference`, checked with `mailMentions`.
  - It works the same on both profiles and survives a sender or template moving between modules.

## Relationships
- Imports `mailMentions` and the `MailedEmail` type from `scripts/e2e/mail-message.ts`.
- `tests/support/e2e/commands.ts` is a graph neighbor and the matchers are written for `cy.emailTo`.
- The module specs (`profile.cy.ts`, `users.cy.ts`) and the journey specs (`ac1`, `ac2`, `ac13`, `ac21`, `ac22`, `ac24`, `in1`) are listed as neighbors.
- `tests/unit/scripts/e2e/mail-filters.spec.ts` pins the matching rules.

## Notes
- A live email with no template name matches `byTemplate` by default. The template check is otherwise done on the subject (`expectMailTemplate`), and refusing every live email would hide the one the spec is waiting for.
- Pass `liveSubject` whenever the mail is the proof. Without it, another mail to the same address in a live inbox would also match.
- Without `liveSubject`, `inLocale` is only as strict as the other filters in the spec.
