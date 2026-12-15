---
source: scripts/e2e/mail-filters.ts
generated_at: 2026-12-14T09:35:48.851009+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/mail-filters.ts

## Purpose
Defines the matchers passed to `cy.emailTo(address, matches)` to pick which of an address's emails a spec means. The demo outbox records the template name and language of each send, while a live SMTP inbox only has the rendered message. Each matcher therefore defines a fallback for when the email lacks that metadata, so the same spec runs on both profiles. The file is pure and lives outside `tests/support/e2e/` so unit tests can cover it without a browser.

## Key elements
- `byTemplate(name, liveSubject?)` matches an email by outbox template name. If the email has no `template`, it matches when `liveSubject` is omitted or the subject includes it.
- `inLocale(tag, liveSubject?)` matches an email by the language it was sent in, using `email.locale`. With no `locale`, it falls back to the same `liveSubject` check on the subject.
- `mailAbout(subject, reference)` matches an email whose subject contains `subject` (case-insensitive) and which mentions `reference`, via `mailMentions`. It behaves the same on both profiles and doesn't depend on a template key.

All three are curried: they take their arguments and return an `(email: MailedEmail) => boolean` predicate.

## Relationships
- Imports `mailMentions` and the `MailedEmail` type from `scripts/e2e/mail-message.ts`.
- Used by the Cypress specs in the neighbor list: the profile and users module specs, and the journey specs (ac1, ac2, ac13, ac21, ac22, ac24, in1).
- `tests/support/e2e/commands.ts` is a neighbor; the matchers are written for the `cy.emailTo` command, per the file's header comment.
- `tests/unit/scripts/e2e/mail-filters.spec.ts` unit-tests the matching rules.

## Notes
- Without `liveSubject`, `byTemplate` and `inLocale` match every live email. Pass `liveSubject` whenever the mail is the proof, because the inbox may hold other mail to the same address.
- On a live inbox the subject is the only template or language signal, so `liveSubject` must be in the language the mail was sent in.
- `mailAbout`'s `subject` fragment must also be in the language the mail was sent in.
