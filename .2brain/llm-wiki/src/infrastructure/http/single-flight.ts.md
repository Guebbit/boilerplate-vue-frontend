---
source: src/infrastructure/http/single-flight.ts
source_sha256: 8525c0af47e1bee1ead71b18e8047c675bda0f5b0eb46bfb891364437d824fb6
context_sha256: 1a42b79fabd7367ac064940143b1aa65dd28baad9105798691a78dd398caa43e
generated_at: 2026-12-14T09:58:36.293298+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/single-flight.ts

## Purpose
Provides a small helper that de-duplicates concurrent async operations. While one attempt is running, any additional callers receive that same in-flight promise instead of starting a new attempt. The module doc cites two uses: the session credential's token renewal (`onUnauthorized`) and the reauth prompt in `step-up.ts`.

## Key elements
- `singleFlight<T>(start: () => Promise<T>): () => Promise<T>` is the only export. It wraps `start` and returns a zero-argument function with the same result type.
  - It keeps a closure variable, `inFlight`. The first call runs `start()` and stores the promise, using `??=`. Calls made before that promise settles get the stored promise back.
  - `.finally` clears `inFlight` when the promise settles, whether it resolves or rejects. The next call after that starts a fresh attempt.

## Relationships
- `step-up.ts` is named in the module doc as a consumer of this pattern, for its reauth prompt, so that concurrent triggers share one prompt. This file does not import anything.

## Notes
- Failures are not cached. A rejected attempt is shared with callers that joined it, and the next call after the rejection retries.
- Callers get no arguments through the wrapper. Any state `start` needs must be captured in its closure.
- Each `singleFlight(...)` call creates its own independent `inFlight` state, so de-duplication applies per wrapped function.
