---
source: tests/unit/infrastructure/observability.spec.ts
source_sha256: 96b682dd6a8489e4994c0b68b4d0990687027b1bd490fb8a19ad2a9e8ad75b30
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:34:05.366807+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/observability.spec.ts

## Purpose
Vitest unit tests for `useObservabilityStore` (`src/infrastructure/observability/store.ts`), a Pinia store. The file was written because the telemetry surface was the largest untested area (the store had 123 mutants with no coverage, per the file's header comment). It covers the Umami analytics half and the unified API through the DOM and `localStorage`. It deliberately does not cover `initFaro`.

## Key elements
- `tag()`: helper that returns the injected `script[data-website-id="site-1"]` element, so tests can fire `load` and `error` events on it.
- `readyStore()`: helper that stubs `VITE_UMAMI_WEBSITE_ID` and `VITE_UMAMI_SRC`, creates the store and calls `initUmami()`.
- `describe('setUmamiConsent')`: tests consent handling.
  - It does nothing without a website id.
  - A `false` consent withholds the script and sets `umami.disabled=1` in `localStorage`.
  - A `true` consent loads the tracker and clears the flag.
  - With `VITE_UMAMI_REQUIRE_CONSENT=false`, an unasked visitor (`undefined`) gets the tracker, but an explicit "no" still silences it.
  - With consent required, an unasked visitor is withheld.
  - The script is injected with `data-exclude-hash` and `data-exclude-search` set to `true`.
  - Blocked storage (`setItem` throws) does not throw.
- `describe('initUmami')`: tests initialization.
  - It returns false and injects nothing with no website id or a whitespace-only id.
  - It injects a deferred script with the configured `src` and sets `umamiReady`.
  - It injects only once however many times it is called.
- `describe('trackUmamiEvent')`: tests the event queue, using a `vi.fn` stand-in for `globalThis.umami.track`.
  - Events are held until the script's `load` event, then sent once with their data.
  - Events are sent straight through once the tracker exists.
  - Held events are dropped on script `error` or when consent is withdrawn.
  - Nothing is queued before injection or without a website id.
  - A rejected `track` promise is swallowed, so no unhandled rejection occurs.
- A final section, cut off in the source I was given, covers error reporting with Faro off.

## Relationships
It depends only on `useObservabilityStore` and on `pinia` and `vitest`. No other graph neighbors are listed.

## Notes
- `beforeEach` creates a fresh Pinia, calls `vi.clearAllMocks()` and empties `document.head`, which gives each test a clean DOM. `localStorage` is cleared only within the `setUmamiConsent` block.
- Configuration is driven by `vi.stubEnv` for `VITE_UMAMI_*` variables.
- The rejected-send test uses a plain function rather than `vi.fn`, because a spy marks the returned rejection as handled. It then awaits one macrotask so any unhandled rejection fails the run.
- `readyStore()` stubs `VITE_UMAMI_SRC` twice, which is redundant.
- The header comment says no visitor identify call exists, so none is tested.
