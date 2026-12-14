---
source: scripts/e2e/totp.ts
source_sha256: 5338e5aba8f77eb18a0be00319c0a1cec3b829d9c601c6f7e9615068e0305306
context_sha256: b5c412d1a9a0206b32a84ade73db0aade66dbb61955ce1be50f48c46c5237c0a
generated_at: 2026-12-14T07:50:26.306116+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/totp.ts

## Purpose
Computes the six-digit TOTP code an authenticator app would show, so Cypress journeys can enrol a secret and then sign in with it. It is pure of Cypress and lives outside `tests/support/e2e/`, so the unit suite can test it without a browser. Per its header comment, it runs in Cypress' Node process rather than in the browser bundle, and uses the same `otplib` major as the verifying backend.

## Key elements
- `TotpRequest` — `{ secret, stepsFromNow }`: a base32 secret and how many 30-second steps ahead to mint for.
- `totpCode(request, now?)` — generates a code for `now + stepsFromNow * 30s`. Use step 0 to confirm a fresh enrolment and at least 1 afterwards, because the backend rejects a replayed step but tolerates one step of drift. `now` is injectable for tests.
- `loginTotpCode(secret, now?, sleep?)` — mints a staff-login code. It picks the earliest of the current or next step that this secret has not used yet, and records that step. If both steps are spent, it sleeps until the clock opens the next one and retries. `now` and `sleep` are injectable.
- `forgetLoginCodes(seededAt?)` — clears the per-secret used-step memory and returns `null`. With no argument (a demo-backend restore) the seed mark resets to `-Infinity`. With `seededAt` (a live reseed finished at that time) it sets a global "seeded through" step.
- `loginTotpCodeFor(secret, apiUrl)` — like `loginTotpCode`, but first fetches `${apiUrl}/__test/clock` to measure the backend's clock skew. It falls back to zero skew if the route is missing, fails or returns an unparseable value.
- Module state: `lastLoginStep` (a `Map` of secret to newest step used), `seededThrough`, `STEP_SECONDS` (30) and `CLOCK_MARGIN_MS` (1500).

## Relationships
- `tests/unit/scripts/e2e/totp.spec.ts` unit-tests this module, using the injectable clock and sleep.
- `cypress.config.ts` is a graph neighbor. The header comment says the code is reached through a Cypress task, so the config presumably registers it, though that registration is not visible in this file.
- `scripts/e2e/device-session.ts` and `scripts/lighthouse/collect.ts` are neighbors. This file shows no direct interaction with either.
- `tests/unit/scripts/e2e/cypress-spec-globs.spec.ts` and `tests/unit/ui/form-image-upload.spec.ts` are neighbors. This file shows no direct interaction with either.

## Notes
- Replay rules: the backend refuses a step twice and accepts the current step and the next. The step before the current one is refused, although the tolerance is meant to be symmetric. So each secret gets about two login codes per half-minute, and further logins wait.
- `loginTotpCode` reads the clock 1.5 s behind (`CLOCK_MARGIN_MS`). This avoids minting a code for a step the backend has not reached yet, since the backend's own reading is a request away.
- Call `forgetLoginCodes` when backend data is restored. A demo restore also resets the backend's replay mark. A live reseed does not, and its own staff logins have already spent the current step.
- Use `loginTotpCodeFor` when the demo backend's clock may have been moved (`cy.travel`). A code minted from the local clock would then be refused.
- The wait on exhausted steps is the delay until the next step opens plus 50 ms.
