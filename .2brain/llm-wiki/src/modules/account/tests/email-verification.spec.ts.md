---
source: src/modules/account/tests/email-verification.spec.ts
generated_at: 2026-12-14T10:20:52.859035+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/email-verification.spec.ts

## Purpose
Vitest unit spec for `src/modules/account/email-verification.ts`. It checks that the resend call returns the server's own cooldown, and that the shared 429 code is read as seconds to wait. Only `@api` is mocked.

## Key elements
- `resendEmailVerificationMock`: a deliberately untyped `vi.fn()` standing in for the `@api` `resendEmailVerification` call. It returns case-by-case fixture shapes that the generated types would reject.
- `vi.mock('@api', ...)`: replaces the `@api` module with a single `resendEmailVerification` that delegates to the mock.
- Dynamic `await import('../email-verification.ts')`: loads `resendEmailVerification` and `emailVerifyResendRetryAfter` from `src/modules/account/email-verification.ts` after the mock is registered.
- `beforeEach`: calls `vi.clearAllMocks()`.
- `describe('resendEmailVerification')`: the mock resolves a contract response with `{ resendAfter: 60 }`, and the function resolves to `60`.
- `describe('emailVerifyResendRetryAfter')`: given `new Error('offline')`, which is not the resend cooldown, it returns `undefined`.

## Relationships
- `tests/support/unit/orval-fixture-schema.ts`: supplies `contractResponse`. The spec calls it with a response schema from `@api/schemas` and a payload to build the mocked response.

## Notes
- The import of the code under test must come after `vi.mock` is declared, which is why it is a top-level `await import`.
- The untyped mock needs an `eslint-disable` for `no-unsafe-return`.
- The file header describes the 429 behavior (the shared code is read as seconds to wait). The tests shown only cover the success cooldown and the non-cooldown rejection. They do not exercise a 429 rejection.
