---
source: tests/unit/scripts/e2e/mail-filters.spec.ts
source_sha256: d980709f9eb7412613bf793fe52a5dd6229d0080e2089396807d172a2f566c80
context_sha256: 4b9b78f2e6175363817555037556a8825824fed663d3e63c2eb6c8c904f4d050
generated_at: 2026-12-14T09:18:11.268869+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/mail-filters.spec.ts

## Purpose
Vitest unit tests for the email-matching predicates in `scripts/e2e/mail-filters.ts`. They pin down how a spec identifies "which email it means" when a mail record may lack a template name or locale (e.g. inbox emails).

## Key elements
- **`describe('byTemplate')`**: verifies `byTemplate(template, subjectFragment?)`:
  - Emails with a `template` field match only if it equals the named template.
  - Emails without a `template` (inbox emails) pass through.
  - If a subject fragment is given, inbox emails must contain it in the subject.
  - The subject fragment is ignored when the email names its template.
- **`describe('inLocale')`**: verifies `inLocale(locale, subjectFallback?)`:
  - Emails with a recorded `locale` are compared on it.
  - Emails with no recorded locale fall back to a subject match when a fallback is given.
  - Without a fallback, a recordless email matches.
- **`describe('mailAbout')`**: verifies `mailAbout(subjectFragment, orderNumber)`:
  - Requires both the subject fragment and the order number.
  - The order number may appear in `lines` (e.g. `'number: ORD-17'`) or in the subject itself.
  - A matching subject about another order fails, and a matching order under another subject fails.

## Relationships
Imports `byTemplate`, `inLocale` and `mailAbout` from `scripts/e2e/mail-filters.ts` (via a relative path) and tests them directly. The file's header comment describes that module's purpose. Test inputs are plain mail-like objects with `to`, `subject`, and optionally `template`, `locale` and `lines`.

## Notes
- The tests show that each filter's behavior depends on which fields the email record has. Missing `template` or `locale` triggers the subject-based fallback or pass-through.
- Subject matching in `inLocale` and `byTemplate` is shown to match a fragment inside a longer subject (e.g. `'Il tuo Ordine'` matches `'Ordine'`). Case sensitivity is not tested.
