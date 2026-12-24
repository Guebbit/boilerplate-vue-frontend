---
source: tests/unit/scripts/e2e/totp.spec.ts
source_sha256: 0efd6cdcc864447fc8b6a138b233b01debb71d67e55a5b5eca5603a77d841cf5
context_sha256: 87ac6be47ed94fb9e02976cbd068f285da90c059459cbb020314008097684c29
generated_at: 2026-12-24T23:32:26.889507+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/totp.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/totp.ts`, which produces the authenticator (TOTP) codes that end-to-end journeys type at login. The tests pin the code generation to known RFC 6238 vectors, to the verifier library the backend uses, and to the one-time-use bookkeeping of login codes.

## Key elements
- `SECRET`: RFC 6238's SHA-1 test secret (base32 of ASCII `12345678901234567890`), used throughout.
- `noSleep`: a wait stub that resolves immediately.
- `describe('totpCode')`:
  - Checks that the code is six digits when no time is given.
  - Checks that `T = 59 s` gives `287082`, the six-digit truncation of the RFC vector `94287082`.
  - Checks that `stepsFromNow: 1` differs from `0`.
  - Checks that a code minted at `1_111_111_109_000` is `081804` and that `verify` from `otplib` accepts it for the same epoch.
- `describe('loginTotpCode')`: uses injected clock and sleep functions and a fixed clock `AT` (5 s into step 100).
  - Each step is handed out once, current step first and then the next. The two codes differ and match `totpCode` at `stepsFromNow` 0 and 1.
  - When both steps are spent, it sleeps once (more than 24 s) and then mints a six-digit code from a later step.
  - `forgetLoginCodes(AT)` marks the step a live reseed spent, so the first login takes the next step.
  - A plain `forgetLoginCodes()` resets the memory, so the same first code is handed out again.
- `describe('loginTotpCodeFor')`: takes a secret and a base URL, with `fetch` stubbed via `vi.stubGlobal`.
  - When the backend serves `{ now: <ISO string> }`, the code is minted from that served clock, so a jumped demo clock still verifies.
  - When the response is `ok: false`, it falls back to the local machine clock and still returns a six-digit code.
  - An `afterEach` hook calls `forgetLoginCodes()`.

## Relationships
- Imports `totpCode`, `loginTotpCode`, `loginTotpCodeFor` and `forgetLoginCodes` from `scripts/e2e/totp.ts`, the only module under test.
- Uses `otplib`'s `verify` as an independent check that codes are valid for the library the backend verifies with.

## Notes
- Each `loginTotpCode` test calls `forgetLoginCodes()` first, because used-step memory is module state shared across tests.
- `loginTotpCodeFor` stubs the global `fetch`. These tests never call `vi.unstubAllGlobals()`, so the stub is not restored automatically.
- The `loginTotpCodeFor` test asserts the code from the served clock, with only a comment noting that the step could shift by a few milliseconds of test runtime.
