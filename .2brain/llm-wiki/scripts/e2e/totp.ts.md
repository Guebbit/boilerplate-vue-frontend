---
source: scripts/e2e/totp.ts
source_sha256: 4b6ba9c6354a87c329882d12808fc83858437dbb0ff6c4ae4d5e2e0bdc1b295f
context_sha256: b5c412d1a9a0206b32a84ade73db0aade66dbb61955ce1be50f48c46c5237c0a
generated_at: 2026-12-24T04:14:58.922928+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/totp.ts

## Purpose
Generates the six-digit TOTP codes an authenticator app would show, so Cypress journeys can enrol a secret and sign in with it. It has no Cypress dependency and sits outside `tests/support/e2e/`, so the unit suite can test it without a browser. It runs in Cypress' Node process (`cy.task('totpCode')`), which keeps the crypto library out of the browser bundle. It uses `otplib`, the same library and major version as the backend that verifies the codes.

## Key elements
- `TotpRequest` — input shape: `secret` (base32) and `stepsFromNow` (30-second steps ahead of now).
- `totpCode(request, now?)` — returns the code for the secret at `now + stepsFromNow * 30s`. `now` is injectable. Use `stepsFromNow` 0 to confirm a fresh enrolment. Later codes need at least 1, because the backend rejects a replayed step but tolerates one step of drift.
- `loginTotpCode(secret, now?, sleep?)` — returns a staff-login code for the earliest step the backend will still accept and that hasn't been used. It considers only the current step and the next one. If both are spent, it sleeps until the clock opens the next step and retries. `now` and `sleep` are injectable for tests.
- `forgetLoginCodes(seededAt?)` — clears the per-secret used-step memory and returns `null`. With `seededAt` (a live reseed finished), it also sets a floor, `seededThrough`, that applies to all secrets. Without it (a demo restore), the floor is reset to `-Infinity`.
- `loginTotpCodeFor(secret, apiUrl)` — runs `loginTotpCode` against the backend's clock. It fetches `${apiUrl}/__test/clock` and computes the skew from the response. If the request fails or the response is unusable, it assumes zero skew.
- Module state: `lastLoginStep` (a `Map` of the newest step minted per secret), `seededThrough`, `STEP_SECONDS` (30) and `CLOCK_MARGIN_MS` (1500).

## Relationships
- `tests/unit/scripts/e2e/totp.spec.ts` is the unit test. The injectable `now` and `sleep` parameters exist for it.
- `cypress.config.ts` and `scripts/e2e/device-session.ts` are graph neighbors. The header says the code runs via the `totpCode` Cypress task, which implies `cypress.config.ts` registers it, but the file itself doesn't show how.
- `scripts/lighthouse/collect.ts`, `tests/unit/scripts/e2e/cypress-spec-globs.spec.ts` and `tests/unit/ui/form-image-upload.spec.ts` are graph neighbors. This file shows no interaction with them.

## Notes
- Login codes are minted from a clock read `CLOCK_MARGIN_MS` (1.5 s) behind the real one. This stops a code from being one step ahead of what the backend accepts, since the backend's reading is a request away.
- Each secret gets only two login codes per half-minute. A spec that signs one account in more often than that waits for the next step instead of failing on replay.
- Call `forgetLoginCodes` whenever the backend data is restored. A live reseed doesn't reset the backend's replay mark, and its own staff logins spend the current step, hence `seededAt`. The demo restore does reset the mark, so keeping the memory would only cause pointless waits.
- `loginTotpCodeFor` exists because the demo backend's clock can move (`cy.travel`) and its replay window moves with it. A live backend has no `/__test/clock` route and shares this machine's clock.
