---
source: tests/support/unit/fixtures-account.ts
source_sha256: 08f08883d703f3ad72dff876ca2f0e227ce3656b4f18e8210d36ff0a85c6c5b7
context_sha256: e4663531dff7dc31482909a1c685e70b739455b9ab2df0eee1f94511a34e98a2
generated_at: 2026-12-14T12:03:46.305135+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fixtures-account.ts

## Purpose
Provides a typed test factory for the `account` module's contract entity. It builds `Account` values for unit specs and validates them against the generated API schema, so an override the contract rejects fails inside the factory instead of surfacing later in a spec. The file is marked `// requires-module: account` and is deleted along with that module.

## Key elements
- `anAccount(overrides?: Partial<Account>): Account`: returns a valid account as `PATCH /account` would answer it. The defaults are `id: '1'`, `email: 'ada@example.com'` and `username: 'ada'`, and `overrides` is spread over them. The body is checked with `contractBody<Account>(UpdateAccountResponse, ...)`.

## Relationships
- Imports `contractBody` from `tests/support/unit/orval-fixture-schema.ts`, which does the schema parsing.
- Imports `UpdateAccountResponse` from `@api/schemas` (the generated contract schema) and the `Account` type from `@types`.
- The account module specs `auth-signup.spec.ts`, `credential.spec.ts` and `locale-preference.spec.ts` (all under `src/modules/account/tests/`) are the graph neighbors that use these fixtures.

## Notes
- The factory returns the original object, not the parsed output. Parsing only validates, so any transformation the schema applies is not reflected in the result.
- The factory is typed with `Partial<Account>` but validated against `UpdateAccountResponse`, so the type and the schema must both accept an override.
- Only the three required fields get defaults. Specs should pass the fields they actually care about.
