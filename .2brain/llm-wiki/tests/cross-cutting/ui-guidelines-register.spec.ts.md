---
source: tests/cross-cutting/ui-guidelines-register.spec.ts
source_sha256: ea070296e63b5534c008cba415db9e7d174433d4e89dfff2cefb65adac80e612
context_sha256: ab23b8067ae68d6adb07a10874d58d02b31591ad6fccc2131d5b4d78ed123f08
generated_at: 2026-12-24T23:24:20.138999+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/ui-guidelines-register.spec.ts

## Purpose
A Vitest spec that keeps the UI-guidelines register (`scripts/audit/ui-guidelines/register.yaml`) from rotting. It checks that every row points at something that exists (a configured ESLint rule, a spec or Cypress file, an audit item, or a documented exclusion). It also checks that every triaged line of Vercel's guidelines has a row.

## Key elements
- `WIG_LINES`: hard-coded list of the Vercel guideline line numbers the register triages. Add a line here when the register triages a new one.
- `rawRegister` / `register`: the YAML file parsed with `yaml`, then validated with `registerSchema`.
- `skillText`: contents of the ui-guidelines audit's `SKILL.md`, used to look up `audit` items.
- `EXTERNAL_AUDITS`: audits outside this repo's `scripts/audit/`. `lighthouse` maps to the `scripts/lighthouse` directory, which must exist. `compliance-frontend` maps to `undefined`, so it is treated as held by the paired backend and always passes.
- `PROBE_FILE`: a `.vue` file under `src/` whose merged ESLint config is used.
- `linesOf(source)`: expands a `wig:N` or `wig:N-M` source into line numbers. Any other source, such as `wcag:2.4.11`, gives `[]`.
- `rowsOf(check)`: filters register rows by their `check` kind.
- `configuredRules()`: uses `ESLint.calculateConfigForFile` on the probe file. It returns the rule ids whose severity is not `0` or `'off'`.
- `auditItemExists(where)`: resolves `audit:item`. For `ui-guidelines`, it matches `**<item>` in `SKILL.md`. For an external audit, it checks the location in `EXTERNAL_AUDITS`. For any other audit, it checks that that audit's `SKILL.md` exists under `scripts/audit/` and contains the item text.
- Test groups:
  - **The rows name real things**
    - The register is non-empty (more than 100 rows) and every check kind in `CHECKS` has at least one row.
    - Every `eslint` row is a configured rule.
    - Every `vitest` and `cypress` row's file exists.
    - Every `audit` row's item exists.
    - Every `excluded` row has a reason of at least 20 characters.
  - **Every Vercel line has a row**
    - Each line in `WIG_LINES` is covered by some row.
    - No row's `wig:` source names a line outside `WIG_LINES`, which catches typos.
  - **The checks bite**
    - Sanity tests that the helpers reject bad input: `local/field-autofill-renamed`, `ui-guidelines:G99`, `design-manual:D99`.
    - They also assert that `local/field-autofill` and `ui-guidelines:G1` pass.

## Relationships
- Reads `scripts/audit/ui-guidelines/register.yaml` (the register under test), resolved from the working directory, so tests must run from the repo root.
- Imports `CHECKS`, `registerSchema` and the `RegisterRow` type from `tests/cross-cutting/ui-guidelines-register.schema.ts`. The schema defines the row shape and the valid check kinds.

## Notes
- The "bite" tests depend on fixtures that are real today: the ESLint rule `local/field-autofill` must stay configured, and the ui-guidelines `SKILL.md` must contain a `**G1` item. Renaming either breaks those tests.
- Audit item lookup for sibling audits is a plain substring match on the item text. For `ui-guidelines` it is a regex that requires `**` before the item and a word boundary after it.
- Module-level parsing means a malformed register or a missing `SKILL.md` fails at import, before any test runs.
