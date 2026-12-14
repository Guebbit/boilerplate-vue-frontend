---
source: tests/cross-cutting/ui-guidelines-register.spec.ts
generated_at: 2026-12-14T08:42:52.548578+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/ui-guidelines-register.spec.ts

## Purpose
A Vitest spec that keeps the UI-guidelines register (`scripts/audit/ui-guidelines/register.yaml`) from rotting. It checks that every row names something that exists (a configured ESLint rule, a spec or Cypress file, an audit item) and that every triaged line of Vercel's guidelines command file is covered by a row.

## Key elements
- `WIG_LINES`: hard-coded list of the line numbers of Vercel's guidelines `command.md` that the register triages. Add a line here when the register triages a new one.
- `rawRegister` / `register`: the YAML read with `yaml`, then validated by `registerSchema.parse`.
- `skillText`: contents of `scripts/audit/ui-guidelines/SKILL.md`, used to find this audit's items.
- `EXTERNAL_AUDITS`: audits outside this repo's `scripts/audit/`. `lighthouse` maps to the `scripts/lighthouse` directory, and `compliance-frontend` maps to `undefined`, meaning the paired backend holds it and nothing is checked locally.
- `PROBE_FILE`: a `.vue` file under `src/` (a products `ProductEdit.vue` view path) used to resolve the ESLint config.
- `linesOf(source)`: expands a `wig:N` or `wig:N-M` source into line numbers. Any other source (e.g. `wcag:2.4.11`) gives `[]`.
- `rowsOf(check)`: filters register rows by check kind.
- `configuredRules()`: calls `ESLint#calculateConfigForFile` on the probe file and returns the ids of rules whose severity is not `0` or `'off'`.
- `auditItemExists(where)`: resolves an `audit:item` string.
  - For the own audit (`ui-guidelines`), it matches `**<item>` (word boundary) in `SKILL.md`.
  - For an external audit, it checks the mapped directory exists, or passes when there is none.
  - For a sibling audit, it checks that `scripts/audit/<audit>/SKILL.md` exists and contains the item text.
- Test groups:
  - "the rows name real things":
    - the register is non-empty (more than 100 rows) and every `CHECKS` kind has at least one row;
    - `eslint` rows are all configured rules;
    - `vitest` and `cypress` rows point to files that exist;
    - `audit` rows resolve to real items;
    - `excluded` rows have a reason of at least 20 characters.
  - "every Vercel line has a row": every `WIG_LINES` entry is covered, and no row cites a line outside `WIG_LINES`, which catches typos.
  - "the checks bite": sanity tests showing the helpers reject a renamed rule (`local/field-autofill-renamed`), a missing item (`G99`, `design-manual:D99`) and handle ranges.

## Relationships
- Imports `CHECKS`, `registerSchema` and the `RegisterRow` type from `ui-guidelines-register.schema.ts`. The schema defines the row shape and the check kinds, and this spec uses them to parse the YAML and to group rows.

## Notes
- Paths are resolved from `process.cwd()`, so the tests must run from the repo root.
- `excluded` rows keep their reason text in the `where` field.
- The "checks bite" tests assume `local/field-autofill` is configured and that `ui-guidelines:G1` exists in `SKILL.md`.
- `register` and the file reads run at module load. A missing or invalid register or `SKILL.md` fails the whole file instead of a single test.
