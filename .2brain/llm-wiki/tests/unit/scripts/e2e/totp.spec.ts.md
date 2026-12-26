---
source: tests/unit/scripts/e2e/totp.spec.ts
source_sha256: 0efd6cdcc864447fc8b6a138b233b01debb71d67e55a5b5eca5603a77d841cf5
context_sha256: 87ac6be47ed94fb9e02976cbd068f285da90c059459cbb020314008097684c29
generated_at: 2026-12-24T23:59:34.705888+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/totp.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/totp.ts`, which produces the authenticator (TOTP) codes that an end-to-end journey types at login. The tests check code correctness against RFC 6238 vectors, the "each step is used once" login-code bookkeeping, and clock sourcing from the backend.

## Key elements
- `SECRET`: RFC 6238's test secret (base32 of ASCII `12345678901234567890`), used throughout.
- `describe('totpCode')`:
  - Returns a six-digit code from the current clock when no time is given.
  - Matches the RFC vector at T=59 s (`287082`).
  - Gives a different code for `stepsFromNow: 1` than for `0`.
  - Produces a code (`081804` at 1,111,111,109 s) that `verify` from `otplib` accepts, which is the library the backend verifies with.
- `describe('loginTotpCode')`: uses an injected clock and a no-op `noSleep`. Fixed time `AT` is 5 s into step 100.
  - Hands out the current step first, then the next, once each.
  - When both steps are spent, sleeps once (more than 24 s, so until the next step) and then mints a six-digit code.
  - After `forgetLoginCodes(AT)` (a live reseed spent the current step), the first login takes the next step.
  - After `forgetLoginCodes()`, the memory resets and the first code repeats.
- `describe('loginTotpCodeFor')`: stubs global `fetch` with `vi.stubGlobal`.
  - Mints from the clock the backend serves, read from a JSON `{ now: ISO string }` response. This keeps a jumped demo clock verifiable.
  - Falls back to the local machine clock when the response is not `ok`.
  - `afterEach` calls `forgetLoginCodes()`.

## Relationships
Tests the exports `totpCode`, `loginTotpCode`, `loginTotpCodeFor` and `forgetLoginCodes` from `scripts/e2e/totp.ts`. It also imports `verify` from `otplib` as an independent check of the generated codes.

## Notes
- `loginTotpCode` takes the clock and the sleep function as injectable arguments, so the tests run without real waiting.
- `forgetLoginCodes` is called at the start of most tests to clear module-level state, so tests depend on resetting it.
- `forgetLoginCodes` takes an optional timestamp, which the tests use to mark the step spent by a reseed.
- The `loginTotpCodeFor` tests stub `fetch` globally but only restore state with `forgetLoginCodes()`. They don't call `vi.unstubAllGlobals`.
