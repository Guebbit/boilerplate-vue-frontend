---
source: src/modules/api-keys/tests/schemas.spec.ts
source_sha256: e4f59a872abb12cfd1d008a35207f8c87a040a812defb51adada9b57931115e7
context_sha256: f5e8f17afe6c2c683e49f989fe34e51d76388224d19c8727fdc28707485a3007
generated_at: 2026-12-14T10:40:46.874625+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/tests/schemas.spec.ts

## Purpose
Vitest unit tests for `apiKeyCreateSchema`, the validation schema behind the API-key "mint" form. They check the schema's rules for name, permissions and expiry. The module doc comment says the error messages are covered in a separate spec (`schemas-i18n.spec.ts`), and this file covers the rules.

## Key elements
- `validCredential`: a baseline payload that passes validation. It has the name `'CI integration'`, one permission (`'products.read'`) and an `expiresAt` ISO string one day in the future. Each test changes one field from this baseline.
- `describe('apiKeyCreateSchema')`: the test suite. Every case calls `safeParse` and asserts only on `.success`. Cases:
  - Accepts the minimal valid credential.
  - Requires an expiry: both a missing `expiresAt` and `''` fail. The test's stated reason is that a credential that never expires is never rotated.
  - Rejects an empty name.
  - Rejects a name of 201 characters and accepts one of exactly 200. The test title calls this the "contract-declared maximum".
  - Rejects an empty `permissions` array and accepts more than one permission.
  - Rejects an `expiresAt` in the past (60 seconds ago).

## Relationships
- Imports `apiKeyCreateSchema` from `../schemas` (`src/modules/api-keys/schemas.ts`), the only unit under test.

## Notes
- The tests only check pass or fail, not error messages or which field failed.
- The valid and past expiry dates are computed from `Date.now()` when the test runs, so the "past" case uses a margin of 60 seconds and the "valid" case a margin of one day.
- The maximum name length (200) is tested at the 200/201 boundary. The test titles say the limit comes from the contract, but this file doesn't show where.
