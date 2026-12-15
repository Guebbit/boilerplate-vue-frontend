---
source: scripts/e2e/live-rate-limit-guard.ts
source_sha256: 1f025a1516e54c53fe77570c628017d3780f425c931803374dd05a04d9a34c0f
context_sha256: da0b6c376d9a8c20aa2b1e80516ed17f1ecbf634a9cce92131d6f34d9fae387b
generated_at: 2026-12-14T09:35:32.686363+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/live-rate-limit-guard.ts

## Purpose
A pre-flight guard for the live Cypress E2E profile. It refuses to start a live run unless `NODE_RATE_LIMIT_REDIS_URL` is set in the current shell. Without that variable, the backend keeps rate-limit counters in its own process memory, where the between-spec reseed (`LIVE_RESET_COMMAND`, run via `cy.exec`) cannot clear them. The reseed warns about this, but `cy.exec` swallows the warning. The run then fails later, when the seeded customer's sixth card payment gets a 429 and the journey times out waiting for `payment-status`. The guard replaces that late failure with one clear error at the start of the run.

## Key elements
- `assertLiveRateLimitStore(liveProfile: boolean, redisUrl?: string): void` is the only export.
  - It returns immediately when `liveProfile` is false, so the demo profile is never affected.
  - It returns when `redisUrl` is defined and non-blank after `trim()`.
  - Otherwise it throws an `Error`. The message names `NODE_RATE_LIMIT_REDIS_URL`, explains the 429 consequence, and tells the user to export the same value as the backend (step 3 of the live E2E recipe referenced in the source).

## Relationships
- `cypress.config.ts` is a graph neighbor of this file.
- `tests/unit/scripts/e2e/live-rate-limit-guard.spec.ts` is the unit spec for this module.

## Notes
- The function takes plain arguments (the `CYPRESS_liveProfile=true` flag and the env value) rather than reading `process.env` itself. The caller passes in "this process's" values.
- A whitespace-only value counts as unset.
