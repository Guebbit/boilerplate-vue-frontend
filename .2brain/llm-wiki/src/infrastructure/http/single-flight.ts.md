---
source: src/infrastructure/http/single-flight.ts
source_sha256: 8525c0af47e1bee1ead71b18e8047c675bda0f5b0eb46bfb891364437d824fb6
context_sha256: 1a42b79fabd7367ac064940143b1aa65dd28baad9105798691a78dd398caa43e
generated_at: 2026-12-14T08:10:38.980246+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/single-flight.ts

## Purpose
Provides a small helper that de-duplicates concurrent async operations. While one attempt is running, any other caller joins that same in-flight promise instead of starting a new one. The module doc names two users of this pattern: the session credential's token renewal (`onUnauthorized`) and the reauth prompt in `step-up.ts`.

## Key elements
- `singleFlight<T>(start: () => Promise<T>): () => Promise<T>`: wraps `start` and returns a zero-argument function with the same result type.
  - The first call invokes `start()` and stores the promise.
  - Calls made while that promise is pending get the stored promise back.
  - When the promise settles, success or failure, the stored promise is cleared via `.finally`. The next call then invokes `start()` again.

## Relationships
- `src/infrastructure/http/step-up.ts`: the module doc names it as a consumer of this pattern, for its reauth prompt. This is the only neighbor in the graph.

## Notes
- Nothing is cached after settlement. A rejection is passed to every caller that joined that attempt, and the next call after it starts a fresh attempt.
- The `.finally` callback runs when the promise settles. The wrapped `finally` promise is what gets returned and shared, so all joiners see the same result or error.
- `start` takes no arguments, so every caller shares one attempt and cannot pass its own parameters to it.
