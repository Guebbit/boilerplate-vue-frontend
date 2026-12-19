---
source: src/modules/account/tests/email-verification.spec.ts
source_sha256: d9fb4ad1d4cf52759afa5336d3c6af090bb3ac0402b5522f3544b65b7db4e49e
context_sha256: b5f420f09d02d16a91ef667cd82b2b47107db8ad216d49fb841f0d65908ecf36
generated_at: 2026-12-19T06:14:43.671027+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/email-verification.spec.ts

## Purpose
Vitest unit tests for `src/modules/account/email-verification.ts`. They check that the resend call answers the server's own cooldown, and that the shared 429 code is read as seconds to wait. Only `@api` is mocked.

## Key elements
- `resendEmailVerificationMock`: an untyped `vi.fn()`. It is deliberately untyped because the mock returns case-by-case fixture shapes that the generated types refuse.
- `vi.mock('@api', ...)`: replaces the `@api` module with a single `resendEmailVerification` export that delegates to the mock.
- Dynamic `await import(...)` of `email-verification.ts`: loads `resendEmailVerification` and `emailVerifyResendRetryAfter` after the mock is registered.
- `beforeEach`: calls `vi.clearAllMocks()`.
- `describe('resendEmailVerification')`: the mock resolves with a contract-shaped response `{ resendAfter: 60 }`, and the test expects the function to resolve with `60`.
- `describe('emailVerifyResendRetryAfter')`: passing a plain `Error('offline')` returns `undefined`, because that rejection is not the resend cooldown.

## Relationships
- `tests/support/unit/orval-fixture-schema.ts`: supplies `contractResponse`, which the test calls with a response schema and a payload to build the mocked resolved value.

## Notes
- The dynamic import must stay after `vi.mock` so the code under test sees the mock.
- Only the success path and the non-cooldown error path are covered here. No test builds a 429 rejection.
- The `eslint-disable` on the mock factory is intentional, because the `vi.fn()` is untyped.
