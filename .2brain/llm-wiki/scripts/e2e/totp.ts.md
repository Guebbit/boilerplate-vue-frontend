---
source: scripts/e2e/totp.ts
source_sha256: 5338e5aba8f77eb18a0be00319c0a1cec3b829d9c601c6f7e9615068e0305306
context_sha256: 11dfad641871d064706af0a36ec0a15b3e14c4b4515e0f29b6c11822a210f4ff
generated_at: 2026-12-14T09:38:13.973341+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/totp.ts

## Purpose
Generates the six-digit TOTP codes an authenticator app would show, so Cypress journeys can enrol a TOTP secret and then sign in with it. It has no Cypress dependency and lives outside `tests/support/e2e/`, so unit tests can cover it without a browser. It runs in Cypress' Node process, which keeps the crypto library out of the browser bundle. It uses `otplib`, the same library and major version as the verifying backend.

## Key elements
- `TotpRequest` — `{ secret, stepsFromNow }`. A step is 30 s. `0` confirms a fresh enrolment; later codes need at least `1`, because the backend rejects a replayed step but tolerates one step of drift.
- `totpCode(request, now?)` — returns the code for a secret at `now + stepsFromNow` steps. `now` is injectable for tests.
- `loginTotpCode(secret, now?, sleep?)` — returns the code for a staff login. It picks the earliest of the current or next step that is greater than the last step used for that secret (and greater than `seededThrough`). If both steps are spent, it sleeps until the clock opens the next one and retries. The clock reading is taken 1500 ms behind (`CLOCK_MARGIN_MS`) to allow for request latency. `now` and `sleep` are injectable.
- `forgetLoginCodes(seededAt?)` — clears the per-secret step memory and returns `null` (so it can serve as a Cypress task). With no argument (demo restore) it resets `seededThrough` to `-Infinity`. With a live-reseed timestamp it sets `seededThrough` to the step that reseed's own staff logins used.
- `loginTotpCodeFor(secret, apiUrl)` — fetches `${apiUrl}/__test/clock`, computes the skew between the backend's clock and the local clock, and calls `loginTotpCode` with a skew-adjusted clock. If the route is missing or fails, the skew is 0.
- Module state: `lastLoginStep` (a `Map` of secret to newest step used) and `seededThrough` (a step mark that applies to all secrets).

## Relationships
- `cypress.config.ts`, `scripts/e2e/device-session.ts`, `tests/support/e2e/admin-api-task.ts` and `scripts/lighthouse/collect.ts` are graph neighbors that likely wire or consume these functions. The file's own comments don't confirm how any of them uses it.
- `tests/unit/scripts/e2e/totp.spec.ts` unit-tests it, using the injectable clock and sleep.
- The header comment says it lives outside `tests/support/e2e/` so the unit suite can import it without Cypress.

## Notes
- Per secret, the backend allows only two usable steps per half-minute: the current one and the next. The step before is refused even though the tolerance is symmetric. A spec that signs in more often than that therefore waits, up to about 30 s of real time.
- `forgetLoginCodes` should be called whenever backend data is restored. A demo restore resets the backend's replay mark, so keeping the old memory would only cause needless waits. A live reseed does not reset it, so pass `seededAt`.
- The demo backend's clock can be moved (`cy.travel`). Use `loginTotpCodeFor` rather than `loginTotpCode` after such a jump, because a code minted from the local clock would be refused.
- `loginTotpCodeFor` uses the global `fetch`, so it needs a Node version that provides it.
