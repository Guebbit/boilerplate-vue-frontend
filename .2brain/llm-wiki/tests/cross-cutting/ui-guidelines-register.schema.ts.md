---
source: tests/cross-cutting/ui-guidelines-register.schema.ts
source_sha256: b4425e537b4eed04e36b101f2995e37a4341ee23edbf708967e9dab7e070070e
context_sha256: f966eb8e612dbffd121fa565889fd3dce4cfc41c8dff1d8b174b9d122af47ee8
generated_at: 2026-12-14T11:41:44.768080+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/ui-guidelines-register.schema.ts

## Purpose
Defines the Zod schema for `scripts/audit/ui-guidelines/register.yaml`. That file has one row per UI-guideline check, or per rule the app deliberately does not apply. The schema sits beside the spec that reads the register, because the spec is the register's only reader in code. The audit's Step 0 reads the YAML by path instead.

## Key elements
- `CHECKS`: the allowed check kinds, as a const tuple: `eslint`, `vitest`, `cypress`, `audit` and `excluded`. `excluded` marks a rule the audit must not flag.
- `registerRowSchema`: a strict object (unknown keys are rejected) describing one row:
  - `id`: unique, kebab case, matching `/^[\d.a-z-]+$/`.
  - `source`: where the rule comes from, e.g. `wig:<line>`, `wig:<first>-<last>`, `wcag:2.4.11` or `govuk`.
  - `rule`: the rule in a few words, never a copy of the source text.
  - `check`: one of `CHECKS`.
  - `where`: depends on `check`. For `eslint` it is a rule id. For `vitest` and `cypress` it is a repo file. For `audit` it is `<audit>:<item>`. For `excluded` it is the reason the rule is not applied.
  - `card`: the decision that shaped the row, e.g. `plan`, a card id like `Q4`, or `UIG-5`.
- `registerSchema`: a strict object `{ rows }`. `rows` must hold at least one row. A refinement rejects duplicate row ids with the message "a row id is used twice".
- `RegisterRow`: the TypeScript type inferred from `registerRowSchema`.

## Relationships
- `ui-guidelines-register.spec.ts` is the code consumer of this schema. It reads the register and validates it against these definitions.

## Notes
- Every string field except `id` is only checked for being non-empty. The conventions in the doc comments, such as the `where` format per check type, are not enforced by the schema.
- Both schemas use `strictObject`, so extra keys in the YAML fail validation.
