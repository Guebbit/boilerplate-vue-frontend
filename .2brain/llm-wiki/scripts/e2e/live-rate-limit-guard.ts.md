---
source: scripts/e2e/live-rate-limit-guard.ts
source_sha256: 1f025a1516e54c53fe77570c628017d3780f425c931803374dd05a04d9a34c0f
context_sha256: da0b6c376d9a8c20aa2b1e80516ed17f1ecbf634a9cce92131d6f34d9fae387b
generated_at: 2026-12-14T07:47:52.923752+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/live-rate-limit-guard.ts

## Purpose
A pre-flight guard for live-profile Cypress E2E runs. The backend keeps rate-limit counters in Redis only when `NODE_RATE_LIMIT_REDIS_URL` is set. Otherwise the counters live in the backend process, where the between-spec reseed (`LIVE_RESET_COMMAND`, run via `cy.exec`) cannot clear them. `cy.exec` swallows the reseed's warning, so the failure would surface late: the seeded customer's sixth card payment gets a 429 and the journey times out waiting for `payment-status`. This guard fails fast with one clear error at the start of the run instead.

## Key elements
- `assertLiveRateLimitStore(liveProfile: boolean, redisUrl?: string): void` is the only export.
  - It returns immediately when `liveProfile` is false (the demo profile never throws).
  - It also returns when `redisUrl` is defined and non-blank after trimming.
  - Otherwise it throws an `Error` that names `NODE_RATE_LIMIT_REDIS_URL`, explains the 429 consequence, and tells the user to export the same value the backend uses. The message points to step 3 of the live E2E recipe document in the docs.

## Relationships
- `cypress.config.ts` is a graph neighbor. The doc comment describes the inputs as `CYPRESS_liveProfile=true` and this process's `NODE_RATE_LIMIT_REDIS_URL`, so the config is the likely caller. The guard file itself contains no import or call that confirms this.
- `tests/unit/scripts/e2e/live-rate-limit-guard.spec.ts` is the unit spec for this function.

## Notes
- The function is pure. It takes its inputs as arguments and does not read `process.env` itself.
- A whitespace-only URL counts as unset.
- The check only verifies that a value exists in the shell running Cypress. It does not check that the value matches the backend's.
