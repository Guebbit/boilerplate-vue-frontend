---
source: tests/unit/scripts/e2e/totp.spec.ts
source_sha256: 7adeafdcf173fb256b483021fbbeeec7b06cd69bb8cfac3b2f381ebaba3d8ee6
context_sha256: 87ac6be47ed94fb9e02976cbd068f285da90c059459cbb020314008097684c29
generated_at: 2026-12-14T09:19:50.666812+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/totp.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/totp.ts`, which produces the authenticator (TOTP) codes that end-to-end journeys type at login. The tests pin the code generation to RFC 6238 vectors, check compatibility with the `otplib` library the backend verifies with, and cover the "never reuse a step" bookkeeping used for logins.

## Key elements
- `SECRET`: the RFC 6238 test secret (ASCII `12345678901234567890`, base32), used throughout.
- `describe('totpCode')`:
  - Codes are six digits.
  - At T=59 s the code is `287082` (the RFC SHA-1 vector, truncated to six digits).
  - `stepsFromNow: 1` gives a different code from `stepsFromNow: 0`.
  - At 1,111,111,109,000 ms the code is `081804`, and `verify` from `otplib` accepts it.
- `describe('loginTotpCode')`: uses an injected clock and an injected `noSleep` (an immediately resolving promise) so no real time passes.
  - Hands out the current step first, then the next. The two codes differ and match `totpCode` with `stepsFromNow` 0 and 1.
  - Once both steps are spent, it sleeps exactly once (more than 24 s) for the next step and then returns a six-digit code.
  - `forgetLoginCodes(AT)` marks the step in progress as spent (a live reseed), so the first login takes the next step.
  - `forgetLoginCodes()` with no argument clears the memory, so the same first code is returned again.
- `describe('loginTotpCodeFor')`: stubs global `fetch` with `vi.stubGlobal`.
  - Mints from the `now` timestamp the backend serves, so a jumped demo clock still verifies.
  - Falls back to the local machine clock when the response is not `ok` (no clock route).
  - An `afterEach` calls `forgetLoginCodes()`.

## Relationships
Tests the exports of `scripts/e2e/totp.ts`: `totpCode`, `loginTotpCode`, `loginTotpCodeFor` and `forgetLoginCodes`. It also imports `verify` from `otplib` as an independent check of the generated codes.

## Notes
- `totpCode` takes an optional second argument, the epoch in milliseconds, to pin the time. `loginTotpCode` takes an injectable clock function and sleep function.
- Each `loginTotpCode` test calls `forgetLoginCodes()` first, because the spent-step memory is module-level state shared between tests.
- The `fetch` stub is installed with `vi.stubGlobal` and is not explicitly unstubbed in this file. Only `forgetLoginCodes()` runs in `afterEach`.
- The tests assume a 30-second step. `AT` is 5 s into step 100.
