---
source: tests/support/unit/fixtures-account.ts
source_sha256: 08f08883d703f3ad72dff876ca2f0e227ce3656b4f18e8210d36ff0a85c6c5b7
context_sha256: 00a4d502a25bf803077d14e46f162b6046e4fa7d2987891b459b356937546e85
generated_at: 2026-12-29T06:19:13.432902+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fixtures-account.ts

## Purpose
Provides a typed test-data factory for the `account` module's contract entity. It builds valid `Account` objects for unit specs and checks them against the generated API schema, so an override the contract rejects fails at the factory instead of later in a test. The file is tied to the `account` module (`// requires-module: account`) and is deleted with it.

## Key elements
- `anAccount(overrides?: Partial<Account>): Account`: returns an account shaped like a `PATCH /account` response.
  - Defaults are `id: '1'`, `email: 'ada@example.com'` and `username: 'ada'`. Overrides are spread over them.
  - Calls `contractBody<Account>(UpdateAccountResponse, {...})` to validate the result.
  - Returns the original object, not the parsed output.

## Relationships
- **`./orval-fixture-schema.ts`**: supplies `contractBody`, which does the schema validation.
- **`@api/schemas`**: supplies the generated `UpdateAccountResponse` schema used for validation.
- **`@types`**: supplies the `Account` type.
- **Specs in `src/modules/account/tests/`**: `auth-signup.spec.ts`, `credential.spec.ts`, `locale-preference-etag.spec.ts` and `locale-preference.spec.ts` are the graph neighbors that consume this fixture.

## Notes
- Validation uses the `UpdateAccountResponse` schema, so only values that schema accepts can be overridden.
- Because the factory returns the input object and not the parse result, schema transforms or defaults are not applied to what specs receive.
