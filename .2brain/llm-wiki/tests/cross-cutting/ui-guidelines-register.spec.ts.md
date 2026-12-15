---
source: tests/cross-cutting/ui-guidelines-register.spec.ts
generated_at: 2026-12-14T11:42:01.513507+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/ui-guidelines-register.spec.ts

## Purpose
A Vitest spec that keeps the UI-guidelines register (`scripts/audit/ui-guidelines/register.yaml`) from going stale. Every row must name something that exists: a configured ESLint rule, an existing Vitest or Cypress file, or a real audit item. Every triaged Vercel guideline line must also have a row. If any of these checks fails, the test fails.

## Key elements
- **`WIG_LINES`**: hard-coded list of line numbers of Vercel's guidelines file that the register triages. Add a line here when the register triages a new one. Lines not in the list are treated as non-rules (headings, prose).
- **`rawRegister` / `register`**: the YAML is parsed with `yaml`, then validated with `registerSchema`.
- **`skillText`**: contents of `scripts/audit/ui-guidelines/SKILL.md`, used to look up this audit's items.
- **`linesOf(source)`**: expands a `wig:N` or `wig:N-M` source into line numbers. Any other source, such as `wcag:2.4.11`, gives `[]`.
- **`rowsOf(check)`**: filters register rows by check kind.
- **`configuredRules()`**: asks ESLint (`calculateConfigForFile`) for the config of a probe `.vue` file under `src/` (`PROBE_FILE`). It returns the set of rule ids that are not `off` or severity `0`.
- **`auditItemExists(where)`**: resolves an `audit:item` reference.
  - For the `ui-guidelines` audit, it looks for `**<item>` in `SKILL.md`.
  - For the entries in `EXTERNAL_AUDITS`, it checks that the directory exists. `lighthouse` maps to `scripts/lighthouse`, and `compliance-frontend` has no local check, so it always passes.
  - For any other audit, it requires `scripts/audit/<audit>/SKILL.md` to exist and contain the item text.
- **Test groups**:
  - *Rows name real things*:
    - The register has more than 100 rows, and no check kind in `CHECKS` is empty.
    - Every `eslint` row names a configured rule.
    - Every `vitest` and `cypress` row names an existing file.
    - Every `audit` row names an existing item.
    - Every `excluded` row has a `where` reason of at least 20 characters.
  - *Every Vercel line has a row*: every line in `WIG_LINES` is covered, and no row references a line outside the list, so typos in a source fail.
  - *The checks bite*: sanity tests for the checks themselves. They use a renamed ESLint rule, `ui-guidelines:G99`, `design-manual:D99` and a `wig:126-127` range.

## Relationships
- Reads `scripts/audit/ui-guidelines/register.yaml`, the file under test. It also reads the `SKILL.md` in the same directory, and sibling audits' `SKILL.md` files under `scripts/audit/`.
- Imports `CHECKS`, `registerSchema` and the `RegisterRow` type from `tests/cross-cutting/ui-guidelines-register.schema.ts`. The schema defines the row shape and the valid check kinds.
- Uses the repo's ESLint config, which must configure `local/field-autofill`. It also reads the files that `vitest` and `cypress` rows point to.

## Notes
- Paths resolve against `process.cwd()`, so tests must run from the repo root.
- The "checks bite" tests assume `local/field-autofill` is configured and `ui-guidelines:G1` exists in `SKILL.md`. Removing either breaks those tests, even if the register itself is fine.
- Audit items for `ui-guidelines` are matched by the regex `\*\*<item>\b`, so `SKILL.md` must bold-prefix item ids. Sibling audits only need the item text to appear anywhere in their `SKILL.md`.
- The file's header comment points to an AI-auditing doc for background.
