---
source: scripts/audit/ui-guidelines/register.yaml
source_sha256: e737bd81580c6cb0ae6b4a51a68813784d9a849b27abd9eb8e0c696ea653cf72
context_sha256: a912576c84352ff0b183bafedb5fc3d26cfd0ad7c77ecf4b9484970af90ed7ab
generated_at: 2026-12-14T07:41:15.520852+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/ui-guidelines/register.yaml

## Purpose
A register of every check in the UI-guideline group: one row per rule, covering existing and new checks, plus rules the app deliberately does not apply. It maps each Web Interface Guidelines item (`wig:N`) to the mechanism that enforces it. `tests/cross-cutting/ui-guidelines-register.spec.ts` validates every row against the repo, so a renamed lint rule or a deleted spec fails there. The audit's Step 0 reads the file.

## Key elements
The file has a single top-level `rows:` list. Each row has these fields:
- `id`: a unique row id such as `wig-16`. A rule enforced by more than one mechanism is split into suffixed rows (`wig-19a`, `wig-19b`).
- `source`: the guideline reference, e.g. `wig:19`.
- `rule`: a short human-readable statement of the rule.
- `check`: one of `eslint | vitest | cypress | audit | excluded`.
- `where`: depends on `check`:
  - `eslint`: a rule id configured for `src/**/*.vue`. Examples are `vuejs-accessibility/*`, `local/*` and `better-tailwindcss/no-restricted-classes`.
  - `vitest` / `cypress`: a file path, e.g. `tests/cross-cutting/css-guidelines.spec.ts` or `tests/support/e2e/a11y-sweep.ts`.
  - `audit`: `<audit>:<item>`. The ui-guidelines items (G2–G15, C5) must exist in that audit's `SKILL.md`. A sibling audit must name the item (`accessibility-manual:1.1.1`, `design-manual:D7`, `lighthouse:unsized-images`).
  - `excluded`: the reason the rule is not applied.
- `card`: the decision that shaped the row. It is either `plan` or a card id (Q2, Q4, Q5a, Q5b, Q7a, Q7c) from `.work/features/ui-guidelines`.

The visible rows cover accessibility, focus, forms, animation and motion, typography, layout and content, images and performance, navigation and URL state, and touch and gestures. The listing is cut off at `wig-114` (safe-area insets).

## Relationships
- `scripts/audit/ui-guidelines/SKILL.md`: the audit skill whose items (`ui-guidelines:G2`, `G3`, `G4`, `G5`, `G6`, `G7`, `G8`, `G9`, `G10`, `G11`, `G12`, `G15`, `C5`) the `audit` rows point to. Those items must be present in that file.
- `scripts/audit/design-manual/SKILL.md`: a sibling audit. Rows `wig-73b` (`design-manual:D7`) and `wig-75` (`design-manual:D9`) refer to items it must name.

## Notes
- Some rules are split across several rows because different mechanisms cover different surfaces. For example, `wig-32a` covers classes via eslint and `wig-32b` covers CSS via vitest.
- Several rows share one `where` target. For example, `local/field-autofill` backs `wig-39`, `wig-40a`, `wig-43` and `wig-48`, and `css-guidelines.spec.ts` backs many of the vitest rows.
- Sibling-audit items such as `accessibility-manual:*` and `lighthouse:*` are not in the `ui-guidelines` SKILL.md, so the sibling audit itself must name them.
