---
source: scripts/e2e/mail-filters.ts
generated_at: 2026-12-19T06:02:26.043151+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/mail-filters.ts

## Purpose
Provides matcher functions that choose which of an address's emails a spec means, for use as the `matches` argument of `cy.emailTo(address, matches)`. The demo outbox records a send's template and language, but a live SMTP inbox only has the rendered message. Each matcher therefore defines what it does when that metadata is missing, so one spec can run on both profiles. The file is pure and sits outside `tests/support/e2e/` so the unit suite can test the rules without a browser.

## Key elements
- `byTemplate(name, liveSubject?)` returns a predicate on a `MailedEmail`.
  - If the email has a `template`, it matches when the template equals `name`.
  - If not (a live inbox email), it matches when `liveSubject` is omitted or the subject contains it.
- `inLocale(tag, liveSubject?)` returns a predicate with the same shape, keyed on `email.locale`.
  - With a locale, it must equal `tag`.
  - Without one, the subject must contain `liveSubject`, or the email matches if none is given.
- `mailAbout(subject, reference)` returns a predicate that matches when the subject contains `subject` (case-insensitive) and `mailMentions(email, reference)` is true. It works the same on both profiles and survives a sender or template moving between modules.

## Relationships
- Imports `mailMentions` and the `MailedEmail` type from `scripts/e2e/mail-message.ts`.
- `tests/support/e2e/commands.ts` is a graph neighbor. The file's header comment names `cy.emailTo` as the consumer of these matchers.
- The Cypress specs listed as neighbors use these matchers to pick emails. They are the profile and users specs, and the journey specs `ac1`, `ac2`, `ac13`, `ac21`, `ac22`, `ac24` and `in1`.
- `tests/unit/scripts/e2e/mail-filters.spec.ts` is the unit test that pins the matching rules.

## Notes
- With `byTemplate` and `inLocale`, a live email with no `liveSubject` always matches. A filter that rejected every live email would hide the one the spec is waiting for.
- Pass `liveSubject` whenever the mail is the proof of the test. Otherwise another mail to the same address in the inbox would match.
- For `byTemplate`, the template check on live mail is otherwise handled by the subject elsewhere (`expectMailTemplate`).
- For `mailAbout`, `subject` must be in the language the mail was sent in.
