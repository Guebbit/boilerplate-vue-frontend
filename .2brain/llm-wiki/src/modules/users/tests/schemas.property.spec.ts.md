---
source: src/modules/users/tests/schemas.property.spec.ts
source_sha256: a101049b54241ca9f4444f056fc0415b54cb00f19a92c8a221005bd4bfaf3796
context_sha256: 8a2b9feaa12c8249880e53f883f7795d4e0687219c0ff22b6f5c8752b01b479b
generated_at: 2026-12-14T11:15:03.546350+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/schemas.property.spec.ts

## Purpose
A property-style Vitest suite that checks the user form schema (`usersSchema`) against the API contract's generated `CreateUserBody` Zod schema. `schemas.spec.ts` pins individual boundaries. This file asks the general question: does the form accept every body the API accepts, and reject every body the API rejects because of a field the form validates? Payloads are generated from the contract, so a contract change automatically changes the tests.

## Key elements
- `VALIDATED_FIELDS`: a `Set` containing `'email'` and `'username'`, the fields the form validates itself. The form passes the other fields through unchecked.
- Test "accepts every body the contract accepts": runs `PROPERTY_RUNS` times. Each run draws a `validPayload(CreateUserBody)` and expects `usersSchema.safeParse(...).success` to be `true`.
- Test "refuses each body the contract refuses because of a field the form validates":
  - It runs `min(PROPERTY_RUNS, 25)` rounds.
  - Each round calls `invalidPayloads(CreateUserBody)` and keeps only cases whose `field` is in `VALIDATED_FIELDS`.
  - It asserts that at least one case remains.
  - It expects every remaining payload to fail `usersSchema.safeParse`. The failure message is `field: violation`.

## Relationships
- `src/modules/users/schemas.ts`: provides `usersSchema`, the schema under test.
- `tests/support/unit/contract-data.ts`: provides `validPayload` and `invalidPayloads`, which generate data from the `CreateUserBody` schema imported from `@api/schemas`.
- `tests/support/unit/knobs.ts`: provides `PROPERTY_RUNS`, the iteration count.

## Notes
- The seed comes from `RANDOM_DATA_SEED`, or a fresh value that is printed on first use. The run count comes from `TEST_PROPERTY_RUNS`.
- Each invalid-payload round starts from a fresh valid base, so the broken field is the only difference.
- Contract violations in fields outside `VALIDATED_FIELDS` are deliberately not asserted as rejections.
