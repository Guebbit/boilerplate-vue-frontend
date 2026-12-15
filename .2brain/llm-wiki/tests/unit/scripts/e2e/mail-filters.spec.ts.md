---
source: tests/unit/scripts/e2e/mail-filters.spec.ts
source_sha256: d980709f9eb7412613bf793fe52a5dd6229d0080e2089396807d172a2f566c80
context_sha256: 4b9b78f2e6175363817555037556a8825824fed663d3e63c2eb6c8c904f4d050
generated_at: 2026-12-14T12:34:11.069093+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/mail-filters.spec.ts

## Purpose
Vitest unit tests for the mail-filter helpers in `scripts/e2e/mail-filters.ts`. They pin down how an e2e spec selects "the right email" when the mail profile may or may not record template names or locales. Some emails carry a `template` or `locale`. Inbox emails don't, so the filters fall back to the subject or lines.

## Key elements
- **`describe('byTemplate')`**: tests `byTemplate(template, subjectFragment?)`.
  - An email with a `template` is kept only if it equals the named template.
  - An email with no template always passes when no subject fragment is given.
  - An email with no template must contain the subject fragment when one is given.
  - The subject fragment is ignored when the email names its template.
- **`describe('inLocale')`**: tests `inLocale(locale, subjectFragment?)`.
  - If the email records a `locale`, the filter compares it to the requested one.
  - If it records no locale, the filter checks the subject for the fragment.
  - With no fragment, a recordless email matches.
- **`describe('mailAbout')`**: tests `mailAbout(subjectFragment, orderNumber)`.
  - The subject must contain the fragment, and the order number must appear. The number can be in `lines` (e.g. `'number: ORD-17'`) or in the subject.
  - A matching subject with a different order number is rejected.
  - A matching order number under a different subject is rejected.

## Relationships
- Imports `byTemplate`, `inLocale` and `mailAbout` from `scripts/e2e/mail-filters.ts`, which is the only module under test.
- The tests build mail objects of the shape `{ to, subject, template?, locale?, lines? }`. Each filter is a predicate returning a boolean.

## Notes
- The `template`/`locale` fields are optional in the test fixtures. Several tests exist only to show the fallback when they are absent.
- The suite runs under Vitest, and the tests need no I/O or mail server.
