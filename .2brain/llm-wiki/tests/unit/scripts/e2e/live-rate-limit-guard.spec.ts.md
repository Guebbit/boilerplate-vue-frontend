---
source: tests/unit/scripts/e2e/live-rate-limit-guard.spec.ts
source_sha256: c7e8cdc62bba607b2661d116aede3e2870e631ef1cb88edae9d00c53252bc1f8
context_sha256: 2bb191c78bf69f534f29d970cedb4c3f50c247987c637fc4b7d96d780e539ec9
generated_at: 2026-12-14T12:33:51.896326+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/live-rate-limit-guard.spec.ts

## Purpose
Vitest unit tests for `assertLiveRateLimitStore`. The guard exists to catch a live e2e run that has no Redis URL configured for the rate limiter. Without one, the reseed can't clear the counters, and a card journey would answer 429 hours into the run. The guard fails early, before the first spec.

## Key elements
- `describe('assertLiveRateLimitStore')` has four cases:
  - Live run (`true`) with an `undefined` URL throws an error that matches `/NODE_RATE_LIMIT_REDIS_URL/`, so the message names the missing variable.
  - Live run with a blank URL (`'   '`) throws the same error.
  - Live run with `'redis://127.0.0.1:6379'` does not throw.
  - Non-live run (`false`, the demo profile) with `undefined` does not throw.

## Relationships
- Imports `assertLiveRateLimitStore` from `scripts/e2e/live-rate-limit-guard.ts`, the only module under test. The calls show the signature: the first argument is a live-run flag and the second is the Redis URL (string or `undefined`).

## Notes
- The tests assert only on the variable name in the error message, not the full wording.
- Whitespace-only values count as unset.
