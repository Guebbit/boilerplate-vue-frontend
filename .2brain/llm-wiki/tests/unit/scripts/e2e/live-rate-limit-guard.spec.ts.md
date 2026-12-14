---
source: tests/unit/scripts/e2e/live-rate-limit-guard.spec.ts
source_sha256: c7e8cdc62bba607b2661d116aede3e2870e631ef1cb88edae9d00c53252bc1f8
context_sha256: 2bb191c78bf69f534f29d970cedb4c3f50c247987c637fc4b7d96d780e539ec9
generated_at: 2026-12-14T09:17:52.547064+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/live-rate-limit-guard.spec.ts

## Purpose
Vitest unit tests for `assertLiveRateLimitStore` from `scripts/e2e/live-rate-limit-guard.ts`. The guard exists to catch a live e2e run that has no Redis URL configured for the rate limiter. Without it, the run would start, the reseed could not clear the counters, and a card journey would answer 429 hours later. The guard fails loudly before the first spec instead.

## Key elements
- `describe('assertLiveRateLimitStore')` contains four cases, each calling `assertLiveRateLimitStore(isLive, redisUrl)`:
  - Live run with `undefined` URL: throws, and the message matches `/NODE_RATE_LIMIT_REDIS_URL/`.
  - Live run with a blank (whitespace-only) URL: throws with the same message.
  - Live run with `redis://127.0.0.1:6379`: does not throw.
  - Non-live (demo profile) run with `undefined` URL: does not throw.

## Relationships
- Imports `assertLiveRateLimitStore` from `scripts/e2e/live-rate-limit-guard.ts`, the only module under test.
- The tests pin the function's observable contract: a boolean live flag as the first argument and an optional URL string as the second. A thrown error must name `NODE_RATE_LIMIT_REDIS_URL`.

## Notes
- Whitespace-only URLs count as unset.
- Only the error message is matched, not the error type.
- The first argument is the live-vs-demo switch. The spec's description of the demo profile is that it is "never asked" for the Redis URL.
