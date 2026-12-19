---
source: tests/cross-cutting/ui-guidelines-register.spec.ts
source_sha256: ea070296e63b5534c008cba415db9e7d174433d4e89dfff2cefb65adac80e612
context_sha256: ab23b8067ae68d6adb07a10874d58d02b31591ad6fccc2131d5b4d78ed123f08
generated_at: 2026-12-19T06:28:16.714586+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/ui-guidelines-register.spec.ts

## Purpose
A Vitest spec that keeps the UI-guidelines register (`scripts/audit/ui-guidelines/register.yaml`) from rotting. Every row must name something that exists: a configured ESLint rule, an existing spec or Cypress file, or a real audit item. Every triaged line of Vercel's web-interface guidelines must also be covered by a row.

## Key elements
- `ROOT`: `process.cwd()`. Tests are expected to run from the repo root.
- `PROBE_FILE`: `src/modules/notes/views/NoteEdit.vue`. ESLint resolves the active rules for this file.
- `OWN_AUDIT`: `'ui-guidelines'`.
- `EXTERNAL_AUDITS`: audits that live outside `scripts/audit/`. `lighthouse` maps to the directory `scripts/lighthouse`. `compliance-frontend` maps to `undefined`, meaning the paired backend holds it and nothing is checked here.
- `WIG_LINES`: the hard-coded list of line numbers of Vercel's guidelines file that the register triages. Headings and prose lines are left out. Add a line here when the register triages a new one.
- `rawRegister` / `register`: the YAML is parsed, then validated with `registerSchema`.
- `skillText`: the contents of the ui-guidelines audit's `SKILL.md`.
- `linesOf(source)`: expands a `wig:N` or `wig:N-M` source into line numbers. Any other source, such as `wcag:2.4.11`, gives `[]`.
- `rowsOf(check)`: filters register rows by check kind.
- `configuredRules()`: uses `ESLint.calculateConfigForFile` on the probe file. It returns the ids of rules whose severity is not `0` or `'off'`.
- `auditItemExists(where)`: resolves an `audit:item` reference in one of three ways.
  - For `ui-guidelines`, it matches `**<item>` (word boundary) in its `SKILL.md`.
  - For an external audit, it checks that the mapped directory exists, or passes when the mapping is `undefined`.
  - For any other audit, it checks that that audit's `SKILL.md` exists under `scripts/audit/` and contains the item text.
- Test groups:
  - **Rows name real things**
    - The register has more than 100 rows, and every check kind in `CHECKS` has at least one row.
    - `eslint` rows name configured rules.
    - `vitest` and `cypress` rows name files that exist.
    - `audit` rows name items that exist.
    - `excluded` rows have a reason of at least 20 characters.
  - **Every Vercel line has a row**
    - Every `WIG_LINES` entry is covered by some row.
    - No row's source references a line outside `WIG_LINES`, so a typo fails.
  - **The checks bite**
    - `local/field-autofill` is configured and a renamed variant is not.
    - `ui-guidelines:G1` exists, while `ui-guidelines:G99` and `design-manual:D99` do not.
    - `linesOf` expands ranges correctly.

## Relationships
- Reads `scripts/audit/ui-guidelines/register.yaml`, the register under test.
- Imports `CHECKS`, `registerSchema`, and the `RegisterRow` type from `tests/cross-cutting/ui-guidelines-register.schema.ts`. It uses them to validate the parsed YAML and to enumerate check kinds.
- Also queries the project's ESLint config, reads audit skill documents, and checks that referenced spec and Cypress files exist.

## Notes
- The "checks bite" tests depend on the `local/field-autofill` rule and the `G1` item existing, so a legitimate rename in the lint config or in the audit's skill document fails them too.
- Failures report `id: where` lists, because each assertion compares a list of offenders to `[]`.
