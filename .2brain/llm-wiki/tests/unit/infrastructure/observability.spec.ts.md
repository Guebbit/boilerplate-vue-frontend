---
source: tests/unit/infrastructure/observability.spec.ts
generated_at: 2026-12-14T09:06:52.508192+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/observability.spec.ts

## Purpose
Vitest unit tests for `useObservabilityStore` (`src/infrastructure/observability/store.ts`), the telemetry surface. The file was written because that store had many mutants with no coverage. It covers the Umami analytics half and the unified API through the DOM and `localStorage`. `initFaro` is deliberately not covered: it dynamically imports two large Faro SDKs, and testing it would mean loading them into jsdom or mocking them so heavily that the test would only assert the mock.

## Key elements
- `tag()` helper: finds the injected `script[data-website-id="site-1"]` so tests can fire `load` and `error` events on it.
- `readyStore()` helper: stubs `VITE_UMAMI_WEBSITE_ID` and `VITE_UMAMI_SRC`, creates the store and calls `initUmami()`, leaving the tracker tag injected.
- Top-level `beforeEach`: sets a fresh Pinia, clears mocks and empties `document.head`.
- `setUmamiConsent` tests:
  - Does nothing without a website id.
  - Without consent, withholds the tracker and sets `umami.disabled` to `'1'`.
  - On consent, loads the tracker and removes `umami.disabled`.
  - With `VITE_UMAMI_REQUIRE_CONSENT=false`, loads for a visitor never asked, but an explicit "no" still silences it.
  - With consent required, withholds the tracker from a visitor never asked.
  - The injected script gets `data-exclude-hash` and `data-exclude-search` set to `true`. The test's comment says this keeps one-time tokens in `#token=` out of pageviews.
  - Does not throw when storage is blocked (`Storage.prototype.setItem` throws).
- `initUmami` tests:
  - Returns false and injects nothing when the id is empty.
  - Treats a whitespace-only id as unset.
  - Injects a deferred script with the configured `src` and sets `umamiReady`.
  - Is idempotent: repeated calls leave a single script tag.
- `trackUmamiEvent` tests, using a `track` stub assigned to `globalThis.umami`:
  - Holds an event until the script's `load` event, then sends it exactly once with its data.
  - Sends immediately once the tracker is present.
  - Drops held events when the script errors, and queues nothing afterwards.
  - Drops held events when consent is withdrawn.
  - Queues nothing before the tracker is injected, or when there is no website id.
  - Swallows a rejected `track` promise.
- A final `describe` block, cut off in the provided content, is introduced by a comment about error reporting with Faro off.

## Relationships
The file has no graph neighbors. It imports only `useObservabilityStore` from `src/infrastructure/observability/store.ts` (via the `@/` alias), plus Vitest and Pinia (`createPinia`, `setActivePinia`).

## Notes
- Env config is set with `vi.stubEnv`. Stubs are not explicitly unstubbed in the visible part of the file, so whether they persist depends on the Vitest config.
- The rejected-send test uses a plain function instead of `vi.fn`, because a spy would mark the rejection as handled. It then awaits one macrotask so that a missing `.catch` would show up as an unhandled rejection and fail the run.
- `trackUmamiEvent` tests call `delete globalThis.umami` in `beforeEach` to reset the tracker stand-in.
- The "survives blocked storage" test calls `vi.restoreAllMocks()` at the end of the test body, so an assertion failure would skip it.
