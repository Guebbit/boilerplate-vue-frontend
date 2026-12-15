---
source: scripts/audit/ui-guidelines/register.yaml
source_sha256: e737bd81580c6cb0ae6b4a51a68813784d9a849b27abd9eb8e0c696ea653cf72
context_sha256: 4f86397e6f842347cb9076256000e0809237d719b495c9e6e0267ca982e64f78
generated_at: 2026-12-14T09:29:02.973313+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/ui-guidelines/register.yaml

## Purpose
A register of the UI-guideline checks. It has one row per check, both existing and new, plus the rules the app deliberately does not apply. Each row maps a numbered guideline (`wig:N`) to the mechanism that enforces it. The audit's Step 0 reads it. `tests/cross-cutting/ui-guidelines-register.spec.ts` checks every row against the repo, so a renamed rule or a deleted spec fails there.

## Key elements
- `rows:` is the single top-level list. Each row has `id`, `source`, `rule`, `check`, `where` and `card`.
- `id` is unique per row. A guideline split across several mechanisms gets letter suffixes, for example `wig-19a`/`wig-19b` and `wig-55a`/`wig-55b`. `source` is the shared `wig:N` reference.
- `rule` is a short human-readable statement of the guideline.
- `check` is one of `eslint | vitest | cypress | audit | excluded`.
- `where` depends on `check`:
  - **eslint:** a rule id configured for `src/**/*.vue`. Examples are `vuejs-accessibility/*`, `better-tailwindcss/no-restricted-classes`, `vue/no-restricted-v-on`, `no-restricted-syntax` and custom `local/*` rules such as `local/field-autofill`, `local/navigation-is-a-link`, `local/no-number-input`, `local/submit-button` and `local/img-dimensions`.
  - **vitest / cypress:** a file path. Examples are `tests/cross-cutting/css-guidelines.spec.ts`, `form-idiom.spec.ts`, `list-url-state.spec.ts`, `copy-style.spec.ts`, `tests/support/e2e/a11y-sweep.ts` and `tests/e2e/specs/layout-checks.cy.ts`.
  - **audit:** `<audit>:<item>`. Items must be in `SKILL.md` for `ui-guidelines` (G2 to G12, G15, C5). A sibling audit must name its item. The sibling audits seen are `accessibility-manual`, `design-manual`, and `lighthouse:unsized-images`.
  - **excluded:** the reason the rule is not applied.
- `card` records the decision that shaped the row. It is `plan` or a card id of `.work/features/ui-guidelines`, such as `Q2`, `Q4`, `Q5a`, `Q5b`, `Q7a` or `Q7c`.
- The rows visible here cover accessibility, focus, forms, motion, typography, content handling, images and performance, URL state, and touch/gesture topics, starting at wig-16.

## Relationships
- `tests/cross-cutting/ui-guidelines-register.spec.ts` validates every row against the repo: rule ids, file paths, and audit items.
- `scripts/audit/ui-guidelines/SKILL.md` is the audit skill. Its `G*`/`C*` items must exist there for `ui-guidelines:` rows, and the audit's Step 0 reads this register.
- `tests/cross-cutting/copy-style.spec.ts` is the `where` target for the copy rules (wig-64 ellipsis character, wig-67 loading labels).
- `scripts/audit/tier-parity/tier-parity.ts` is a neighboring audit. Beyond the graph link, this file's content does not show how the two interact.
- `shared/rules/copy-terms.yaml` is a graph neighbor. No row in the visible portion references it.

## Notes
- Keep `where` exact. Renaming an ESLint rule or moving or deleting a referenced spec breaks the register spec.
- Multiple rows can point at the same mechanism, for example several rows use `local/field-autofill`, `css-guidelines.spec.ts` or `ui-guidelines:G5`. Rules with more than one enforcement path are split into `a`/`b` rows.
- The file uses 4-space indentation under `rows:`, and string values are single-quoted.
