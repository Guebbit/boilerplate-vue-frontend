---
source: tests/unit/support/orval-fixture-schema.spec.ts
source_sha256: f976b95eae513ae2d10d4636b1cab839dc7dddab9e41a689b90ba260124b2d7b
context_sha256: b5f420f09d02d16a91ef667cd82b2b47107db8ad216d49fb841f0d65908ecf36
generated_at: 2026-12-14T09:25:49.272203+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/support/orval-fixture-schema.spec.ts

## Purpose
Unit tests for `parseOrvalFixture`, the helper that validates every canned `orvalMutator` answer against the route contract. The tests are pinned on `GET /` (the health probe, `{ status: 'ok' }`), a route no module owns. A failure here points at the helper itself, not at a module.

## Key elements
- **Valid fixture test**: `parseOrvalFixture('get', '/', { status: 'ok' })` returns the same object it was given (`toBe`, identity). The lowercase `'get'` is accepted.
- **Invalid fixture test**: `parseOrvalFixture('GET', '/', { status: 'down' })` throws a `ZodError`. It also records a soft failure through `expect.soft(false, <message>)` followed by `.toBe(true)`. The message contains `GET / fixture does not match the contract:`. The test mocks `expect.soft` with `vi.spyOn` to capture this.
- **Unknown route test**: `parseOrvalFixture('GET', '/no-such-route', {})` throws `parseOrvalFixture: no route in ROUTES for GET /no-such-route`.
- `afterEach` calls `vi.restoreAllMocks()` so the `expect.soft` spy does not leak between tests.

## Relationships
- Imports `parseOrvalFixture` from `tests/support/unit/orval-fixture-schema.ts`, which is the only code under test. The unknown-route error message refers to a `ROUTES` table, which that module evidently owns.
- Uses `ZodError` from `zod` to assert the type of the thrown error.

## Notes
- Because the invalid-fixture test replaces `expect.soft`, it checks the soft-failure recording without failing the test run itself.
- The method is evidently matched case-insensitively. Both `'get'` and `'GET'` resolve to the same route, and the messages show the method in upper case.
