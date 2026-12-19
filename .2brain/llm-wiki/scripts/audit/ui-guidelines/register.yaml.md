---
source: scripts/audit/ui-guidelines/register.yaml
source_sha256: e737bd81580c6cb0ae6b4a51a68813784d9a849b27abd9eb8e0c696ea653cf72
context_sha256: 7b5e119add59d52d1c13d3215c5ce4f370978e567dda9b922476f81c72c69540
generated_at: 2026-12-19T04:21:59.047509+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/ui-guidelines/register.yaml

## Purpose
A register of every UI-guideline check, existing and new, plus the rules the app deliberately does not apply. Each row maps one rule (mostly from a numbered "wig" guideline list) to the mechanism that enforces it. A cross-cutting spec, `tests/cross-cutting/ui-guidelines-register.spec.ts`, checks every row against the repo. A renamed lint rule or a deleted spec therefore fails that test. The audit's Step 0 reads the file.

## Key elements
The file has a single top-level `rows:` list. Each row has these fields:
- `id`: the row identifier, e.g. `wig-16`. A suffix (`a`, `b`) splits one source rule across several checks.
- `source`: the origin of the rule, e.g. `wig:16`.
- `rule`: a short human-readable statement of the rule.
- `check`: the enforcement type. One of `eslint`, `vitest`, `cypress`, `audit` or `excluded`.
- `where`: the location of the check. Its meaning depends on `check`:
  - `eslint`: a rule id configured for `src/**/*.vue`. Examples are `vuejs-accessibility/alt-text`, `local/field-autofill`, `local/no-number-input`, `local/submit-button`, `local/navigation-is-a-link`, `local/img-dimensions`, `better-tailwindcss/no-restricted-classes`, `vue/no-restricted-v-on` and `no-restricted-syntax`.
  - `vitest` and `cypress`: a file path. Examples are `tests/cross-cutting/css-guidelines.spec.ts`, `form-idiom.spec.ts`, `copy-style.spec.ts`, `list-url-state.spec.ts`, `tests/support/e2e/a11y-sweep.ts` and `tests/e2e/specs/layout-checks.cy.ts`.
  - `audit`: `<audit>:<item>`. Examples are `ui-guidelines:G2`, `accessibility-manual:1.1.1`, `design-manual:D7` and `lighthouse:unsized-images`.
  - `excluded`: the reason the rule is not applied.
- `card`: the decision that shaped the row. It is either `plan` or a card id such as `Q2`, `Q4`, `Q5a`, `Q7a`, from `.work/features/ui-guidelines`.

The visible rows cover accessibility (wig-16 to 27), focus (31 to 35), forms (39 to 49), motion (53 to 60), typography and copy (64 to 69), content and layout (73 to 76), images and performance (80 to 91), navigation and URL state (97, 98), touch and gestures (105 to 110), and the start of safe-area insets (wig-114).

## Relationships
- `scripts/audit/design-manual/SKILL.md`: rows with `check: audit` point at audit items. Rows such as `design-manual:D7` (truncation) and `design-manual:D9` (empty states) refer to items of the design-manual audit. The header says that a sibling audit must name the item a row points at.

## Notes
- Several rules use the same `where` target. Examples are `local/field-autofill` (wig-39, 40a, 43, 48) and `ui-guidelines:G5` (wig-56 to 58).
- Some sources are split into `a` and `b` rows because different mechanisms cover different parts. Examples are classes versus CSS for wig-32 and wig-55, and lint versus audit for wig-45.
