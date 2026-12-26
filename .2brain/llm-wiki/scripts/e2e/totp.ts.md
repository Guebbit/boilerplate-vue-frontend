---
source: scripts/e2e/totp.ts
source_sha256: 4b6ba9c6354a87c329882d12808fc83858437dbb0ff6c4ae4d5e2e0bdc1b295f
context_sha256: 11dfad641871d064706af0a36ec0a15b3e14c4b4515e0f29b6c11822a210f4ff
generated_at: 2026-12-24T23:26:27.482907+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/totp.ts

## Purpose
Mints the six-digit TOTP code an authenticator app would show for a base32 secret, so Cypress journeys can enrol a secret and then sign in with it. It has no Cypress dependency and lives outside `tests/support/e2e/`, so the unit suite can test it without a browser. It runs in Cypress' Node process, reached via `cy.task('totpCode')`, so the browser bundle carries no crypto library. It uses `otplib` at the same major version as the verifying backend.

## Key elements
- `TotpRequest`: input type with `secret` (base32) and `stepsFromNow` (30-second steps ahead of now).
- `totpCode(request, now?)`: returns the code for `now + stepsFromNow * 30s`. Use 0 to confirm a fresh enrolment. Use at least 1 for later codes, because the backend rejects a replayed step and tolerates one step of drift. `now` is injectable.
- `loginTotpCode(secret, now?, sleep?)`: returns the code for a staff login.
  - It reads the clock 1.5 s behind (`CLOCK_MARGIN_MS`).
  - It picks the earliest of the current or next step that is later than the last step used for that secret, or later than `seededThrough`.
  - If both steps are spent, it sleeps until the next step opens and retries.
  - `now` and `sleep` are injectable.
- `forgetLoginCodes(seededAt?)`: clears the per-secret used-step memory and returns `null`.
  - With no argument (a demo restore), it resets `seededThrough` to `-Infinity`.
  - With a live reseed's finish time, it sets `seededThrough` to the step at that time minus the margin.
- `loginTotpCodeFor(secret, apiUrl)`: calls `loginTotpCode` against the backend's clock. It fetches `${apiUrl}/__test/clock` and uses the offset from the local clock. If the fetch fails, the response is not ok, or the body is unparsable, it falls back to the local clock (skew 0).
- Module state: `lastLoginStep` (a `Map` from secret to the newest step used) and `seededThrough`.

## Relationships
- `tests/unit/scripts/e2e/totp.spec.ts` is the unit test. The injectable `now` and `sleep` parameters exist for it.
- `cypress.config.ts` is the likely place the `totpCode` task is registered, since the header says it runs in Cypress' Node process. The file itself shows no registration.
- `tests/support/e2e/admin-api-task.ts` and `scripts/e2e/device-session.ts` are graph neighbors. The file shows no direct interaction with either.
- `scripts/lighthouse/collect.ts`, `tests/unit/scripts/e2e/cypress-spec-globs.spec.ts` and `tests/unit/ui/form-image-upload.spec.ts` are also neighbors. No interaction is visible in this file.

## Notes
- Replay protection drives the design. The backend refuses any step at or before the last one it accepted, and it accepts the previous, current and next step.
  - `loginTotpCode` offers only the current and next step, so there are two codes per 30 seconds per secret.
  - A spec that signs one account in more often than that waits for the clock rather than failing on a replay.
- The login-step memory is module-level state in the Node process. Call `forgetLoginCodes` when the backend's data is restored or reseeded.
  - A demo restore also resets the backend's replay mark.
  - A live reseed does not reset it, and its own staff logins spend the current step. This is why `seededThrough` exists.
- `loginTotpCodeFor` is needed because the demo backend's clock can be moved (`cy.travel`) and its replay window follows. A live backend shares this machine's clock.
