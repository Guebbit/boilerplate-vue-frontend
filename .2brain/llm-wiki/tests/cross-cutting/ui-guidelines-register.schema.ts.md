---
source: tests/cross-cutting/ui-guidelines-register.schema.ts
source_sha256: b4425e537b4eed04e36b101f2995e37a4341ee23edbf708967e9dab7e070070e
context_sha256: f966eb8e612dbffd121fa565889fd3dce4cfc41c8dff1d8b174b9d122af47ee8
generated_at: 2026-12-14T08:42:37.142449+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/ui-guidelines-register.schema.ts

## Purpose
Defines the zod schema for `scripts/audit/ui-guidelines/register.yaml`. That file has one row per UI-guideline check, or per rule the app deliberately does not apply. The schema sits beside the spec that reads the register, since that spec is the register's only reader in code. The audit's Step 0 reads the YAML directly by path.

## Key elements
- `CHECKS`: the allowed check kinds, as a const tuple: `eslint`, `vitest`, `cypress`, `audit`, `excluded`. `excluded` marks a rule the audit must not flag.
- `registerRowSchema`: a strict object (unknown keys rejected) for one row:
  - `id`: unique, kebab case, matching `/^[\d.a-z-]+$/`.
  - `source`: where the rule comes from, e.g. `wig:<line>`, `wig:<first>-<last>`, `wcag:2.4.11`, `govuk`.
  - `rule`: the rule in a few words, never a copy of the source text.
  - `check`: one of `CHECKS`.
  - `where`: depends on `check`:
    - `eslint`: a rule id.
    - `vitest` / `cypress`: a repo file.
    - `audit`: `<audit>:<item>`.
    - `excluded`: the reason the rule is not applied.
  - `card`: the decision that shaped the row, such as `plan`, a card id like `Q4`, or `UIG-5`.
- `registerSchema`: a strict object `{ rows: RegisterRow[] }` with at least one row. A refinement rejects duplicate ids with the message "a row id is used twice".
- `RegisterRow`: the type inferred from `registerRowSchema`.

## Relationships
- `tests/cross-cutting/ui-guidelines-register.spec.ts` is the schema's only reader in code, per the module doc. The spec uses it to validate the register YAML.

## Notes
- The string fields are only checked for non-emptiness (`min(1)`). The schema does not verify the semantics described in the doc comments. For example, it does not check that a `vitest` row's `where` points at an existing file, or that `where` matches the form implied by `check`.
- Id uniqueness is enforced only at the whole-file level by the `refine` on `registerSchema`. `registerRowSchema` alone does not enforce it.
