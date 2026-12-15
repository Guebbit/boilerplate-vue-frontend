---
source: tests/cross-cutting/ui-guidelines-register.spec.ts
source_sha256: ea070296e63b5534c008cba415db9e7d174433d4e89dfff2cefb65adac80e612
context_sha256: 4f5abb157c60291212e946ef82b16d9f32658e0c07da6eb5115afb371ee886c4
generated_at: 2026-12-15T05:24:34.144673+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/ui-guidelines-register.spec.ts

## Purpose
A Vitest spec that keeps the UI-guidelines register (`scripts/audit/ui-guidelines/register.yaml`) from rotting. It checks that every row points at something that exists: a configured ESLint rule, an existing Vitest or Cypress file, or an existing audit item. It also checks that every triaged line of Vercel's web interface guidelines has a row.

## Key elements
- `WIG_LINES`: the hard-coded list of Vercel guideline line numbers that the register must triage. Add a line here when the register triages a new one.
- `rawRegister` / `register`: the YAML file, read and then validated with `registerSchema`.
- `skillText`: the contents of `scripts/audit/ui-guidelines/SKILL.md`.
- `EXTERNAL_AUDITS`: maps audits outside `scripts/audit/` to a directory that must exist. `lighthouse` maps to `scripts/lighthouse`. `compliance-frontend` maps to `undefined`, meaning the paired backend holds it.
- `linesOf(source)`: expands a `wig:N` or `wig:N-M` source into line numbers. Any other source, such as `wcag:…`, gives `[]`.
- `rowsOf(check)`: filters register rows by check kind.
- `configuredRules()`: uses `ESLint.calculateConfigForFile` on a probe `.vue` file (`PROBE_FILE`, under `src/modules/products/views/`). It returns the rule ids that are not `off` or severity `0`.
- `auditItemExists(where)`: resolves an `audit` row's `audit:item` target.
  - For `ui-guidelines`, it matches `**<item>` in `SKILL.md`.
  - For an external audit, it checks the mapped directory.
  - For any other audit, it checks that `scripts/audit/<audit>/SKILL.md` exists and contains the item text.
- Test groups:
  - **Rows name real things:**
    - The register has more than 100 rows, and every check kind has at least one row.
    - `eslint` rows name configured rules.
    - `vitest` and `cypress` rows name files that exist.
    - `audit` rows name existing items.
    - `excluded` rows have a `where` reason of at least 20 characters.
  - **Every Vercel line has a row:** each line in `WIG_LINES` is covered, and no row cites a line outside `WIG_LINES`, so a typo in a source fails.
  - **The checks bite:** sanity tests for `local/field-autofill` (configured) against `local/field-autofill-renamed` (not), for `ui-guidelines:G1` against `G99` and `design-manual:D99`, and for `linesOf`.

## Relationships
- Imports `CHECKS`, `registerSchema` and the `RegisterRow` type from `tests/cross-cutting/ui-guidelines-register.schema.ts`. The schema validates the YAML, and `CHECKS` lists the row kinds that must each be non-empty. This spec adds the cross-checks against the real repo.

## Notes
- Paths resolve from `process.cwd()`, so tests must run from the repo root.
- The module reads the register and `SKILL.md` when it loads, so a missing file or a schema failure breaks the whole suite at import time.
- Only `ui-guidelines` audit items are matched by `**<item>` plus a word boundary. Sibling audits use a plain substring match on the item text.
- The ESLint check looks only at the config for the single probe file.
