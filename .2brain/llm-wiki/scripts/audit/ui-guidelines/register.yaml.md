---
source: scripts/audit/ui-guidelines/register.yaml
source_sha256: e737bd81580c6cb0ae6b4a51a68813784d9a849b27abd9eb8e0c696ea653cf72
context_sha256: 6f56661b4698d3a69aaa10b4f1c975909fd4551dff410d89e479388611ebb94b
generated_at: 2026-12-24T23:14:20.632648+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/ui-guidelines/register.yaml

## Purpose
A register of every UI-guideline check, covering both existing and new ones, plus the rules the app deliberately does not apply. Each row maps a guideline rule (identified by a `wig:<n>` source) to the mechanism that enforces it. `tests/cross-cutting/ui-guidelines-register.spec.ts` checks every row against the repo, so a renamed ESLint rule or a deleted spec fails the test. The audit's Step 0 reads the file.

## Key elements
The file has a single top-level key, `rows:`, which is a list of entries with these fields:
- `id`: unique row id, such as `wig-16`. A letter suffix (`wig-19a`, `wig-19b`) splits one source rule into several checks.
- `source`: the originating guideline item, as `wig:<n>`.
- `rule`: short human-readable statement of the rule.
- `check`: the enforcement type. Allowed values are `eslint`, `vitest`, `cypress`, `audit` and `excluded`.
- `where`: the location of the check, with a format that depends on `check`:
  - `eslint`: a rule id configured for `src/**/*.vue`. Examples are `vuejs-accessibility/alt-text`, `local/field-autofill`, `local/submit-button`, `local/navigation-is-a-link`, `local/no-number-input`, `local/img-dimensions`, `better-tailwindcss/no-restricted-classes`, `vue/no-restricted-v-on` and `no-restricted-syntax`.
  - `vitest` and `cypress`: a file path.
  - `audit`: `<audit>:<item>`. The audit is `ui-guidelines`, `accessibility-manual`, `design-manual` or `lighthouse`. Items look like `G2`, `C5`, `D7` or a numbered criterion.
  - `excluded`: the reason the rule is not applied.
- `card`: the decision that shaped the row. It is either `plan` or a card id under `.work/features/ui-guidelines` (for example `Q2`, `Q4`, `Q5a`, `Q7c`).

The visible rows cover these areas:
- Accessibility and keyboard (wig-16 to wig-27).
- Focus (wig-31 to wig-35).
- Forms and inputs (wig-39 to wig-49).
- Motion and animation (wig-53 to wig-60).
- Typography and copy (wig-64 to wig-69).
- Layout and content (wig-73 to wig-76).
- Images and performance (wig-80 to wig-91).
- URL state and interaction (wig-97 to wig-110).
- Safe-area insets (wig-114), where the content is cut off.

## Relationships
- `tests/cross-cutting/ui-guidelines-register.spec.ts` validates the register against the repo.
- **Vitest targets**:
  - `css-guidelines.spec.ts`: outline removal, `:focus-visible`, reduced motion, `transform`/`opacity` animation, `transition: all`, muted loops, text balance and tap highlight.
  - `copy-style.spec.ts`: ellipsis character and loading labels.
  - `form-idiom.spec.ts`: inline errors and unsaved-changes warnings.
  - `list-url-state.spec.ts`: URL reflects list state.
  - `design-tokens.spec.ts` is a neighbor, but it is not visible in the rows shown.
- **Cypress targets**:
  - `tests/support/e2e/a11y-sweep.ts`: icon-only button names, heading order and skip link, checkbox and label hit target, long content and `min-w-0`.
  - `tests/e2e/specs/layout-checks.cy.ts`: anchored scrolls, focus visibility and sticky UI.
- **Audit targets**:
  - `scripts/audit/ui-guidelines/SKILL.md`: items G2 to G12, G15 and C5. Per the file header, these must be present in that SKILL.md.
  - `scripts/audit/accessibility-manual/SKILL.md`: rows for decorative icon hiding, async update announcements, pausable autoplay and gesture alternatives point to numbered items in this audit.
  - `scripts/audit/design-manual/SKILL.md`: items D7 and D9.
  - `lighthouse:unsized-images` also appears as an audit target.
- `tests/unit/i18n/pseudo.spec.ts` is a graph neighbor, but no visible row references it.

## Notes
- Several source rules are split into multiple rows with `a`/`b` suffixes. Each part is checked by a different mechanism, for example class-level ESLint plus CSS-level Vitest for the outline and `transition: all` rules.
- `local/field-autofill` backs several rules (wig-39, wig-40a, wig-43, wig-48).
- `local/navigation-is-a-link` backs both wig-19b and wig-98.
- For `audit` rows, the header says the named item must exist in the `ui-guidelines` SKILL.md. For a sibling audit, the item must be named in that audit.
