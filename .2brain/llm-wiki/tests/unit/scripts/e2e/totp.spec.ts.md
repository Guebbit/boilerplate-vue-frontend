---
source: tests/unit/scripts/e2e/totp.spec.ts
source_sha256: 7adeafdcf173fb256b483021fbbeeec7b06cd69bb8cfac3b2f381ebaba3d8ee6
context_sha256: 87ac6be47ed94fb9e02976cbd068f285da90c059459cbb020314008097684c29
generated_at: 2026-12-14T12:35:57.909454+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/totp.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/totp.ts`, which produces the authenticator (TOTP) codes that end-to-end journeys type at login. The tests check code format, correctness against RFC 6238 vectors, one-time hand-out of login codes, and the choice of clock.

## Key elements
- `SECRET`: RFC 6238's test secret (ASCII `12345678901234567890`) in base32. All tests use it.
- `describe('totpCode')`:
  - The code is six digits.
  - At T = 59 s it equals the RFC 6238 vector, `287082`.
  - `stepsFromNow: 1` gives a different code than `stepsFromNow: 0`.
  - The code is accepted by `otplib`'s `verify` at the epoch it was minted for. At 1_111_111_109 s the code is `081804`.
- `describe('loginTotpCode')`:
  - It takes an injected clock and sleep. A no-op `noSleep` keeps the tests fast.
  - It hands out each step once, earliest first: the current step, then the next.
  - When both steps are spent, it sleeps once for more than 24 s, then mints from the following step.
  - `forgetLoginCodes(AT)` marks the step a live reseed spent. The first login then gets the next step.
  - `forgetLoginCodes()` with no argument clears the memory, so the same first code is issued again.
- `describe('loginTotpCodeFor')`:
  - It stubs global `fetch` with `vi.stubGlobal`.
  - It mints from the clock the backend serves, read from a JSON `{ now: ISO string }` response. A jumped demo clock therefore still verifies.
  - It falls back to the local machine clock when the response is `ok: false`.
  - `afterEach` calls `forgetLoginCodes()`.

## Relationships
- Imports `totpCode`, `loginTotpCode`, `loginTotpCodeFor` and `forgetLoginCodes` from `scripts/e2e/totp.ts`, the only module under test.
- Uses `otplib`'s `verify`, which the tests treat as the library the backend verifies with, to cross-check the minted codes.

## Notes
- `totpCode(opts, nowMs?)` takes an optional timestamp in milliseconds. Tests pass fixed values so results are deterministic.
- The login-code tests call `forgetLoginCodes()` first because spent steps are kept in shared state between tests.
- The `loginTotpCodeFor` tests stub `fetch` with `vi.stubGlobal` but never unstub it. Only `afterEach` calls `forgetLoginCodes()`, so the stub stays in place unless the Vitest config restores globals.
