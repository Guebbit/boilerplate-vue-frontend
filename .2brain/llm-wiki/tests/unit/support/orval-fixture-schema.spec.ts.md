---
source: tests/unit/support/orval-fixture-schema.spec.ts
source_sha256: f976b95eae513ae2d10d4636b1cab839dc7dddab9e41a689b90ba260124b2d7b
context_sha256: b5f420f09d02d16a91ef667cd82b2b47107db8ad216d49fb841f0d65908ecf36
generated_at: 2026-12-14T12:41:56.997219+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/support/orval-fixture-schema.spec.ts

## Purpose
Unit tests for `parseOrvalFixture`, the helper that validates every canned `orvalMutator` answer against the contract's route schema. The tests are pinned to `GET /` (the health probe, `{ status: 'ok' }`). No module owns that route, so a failure points at the helper and not at a module.

## Key elements
- **Happy-path test**: `parseOrvalFixture('get', '/', { status: 'ok' })` returns the same object it was given, checked by identity with `toBe`. The lowercase `'get'` also shows that the method is accepted in lowercase.
- **Invalid-fixture test**: `{ status: 'down' }` on `GET /` throws a `ZodError`. It also records a soft failure through `expect.soft(false, ...)`, whose message contains `GET / fixture does not match the contract:`, and then calls `.toBe(true)` on the returned record. The test mocks `expect.soft` with `vi.spyOn`, so the soft failure is asserted and never reaches the test run.
- **Unknown-route test**: `GET /no-such-route` throws `parseOrvalFixture: no route in ROUTES for GET /no-such-route`.
- **`afterEach`**: calls `vi.restoreAllMocks()` so the `expect.soft` spy doesn't leak between tests.

## Relationships
- Imports `parseOrvalFixture` from `tests/support/unit/orval-fixture-schema.ts`, the only unit under test.
- The error message refers to `ROUTES`, which is the route table the helper looks routes up in.

## Notes
- A bad fixture both throws and registers an `expect.soft` failure. The soft failure means the test is marked failed even if some caller catches the thrown error.
