---
source: tests/unit/infrastructure/observability.spec.ts
source_sha256: 96b682dd6a8489e4994c0b68b4d0990687027b1bd490fb8a19ad2a9e8ad75b30
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:22:10.050343+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/observability.spec.ts

## Purpose
Vitest unit tests for `useObservabilityStore` (`src/infrastructure/observability/store.ts`). The file was written because the telemetry surface had no coverage: the store carried 123 mutants with no coverage. It covers the Umami half of the store and the unified API. It does not cover `initFaro`, which dynamically imports the Faro SDKs and would need either heavy SDK loading in jsdom or mocks that test only themselves.

## Key elements
- `tag()`: helper that finds the injected `script[data-website-id="site-1"]` so tests can fire `load` and `error` events on it.
- `readyStore()`: helper that stubs `VITE_UMAMI_WEBSITE_ID` and `VITE_UMAMI_SRC`, creates the store and calls `initUmami()`. It returns a store with the tracker tag injected.
- `describe('setUmamiConsent')`: covers these behaviours:
  - It does nothing without a website id.
  - Without consent it withholds the tag and sets `localStorage['umami.disabled']='1'`.
  - Consent loads the tag and clears the flag.
  - `VITE_UMAMI_REQUIRE_CONSENT=false` lets a visitor who was never asked load the tag. An explicit `false` still silences it.
  - A visitor who was never asked is withheld while consent is required.
  - The script tag gets `data-exclude-hash` and `data-exclude-search` set to `true`.
  - Blocked storage (`setItem` throws) does not throw.
- `describe('initUmami')`: covers these behaviours:
  - It returns `false` and injects nothing with no website id. A whitespace-only id counts as unset.
  - It injects a deferred script with the configured `src`, and `umamiReady` becomes `true`.
  - It injects only once, however many times it is called.
- `describe('trackUmamiEvent')`: uses a `track` `vi.fn` set up as `globalThis.umami`. It covers these behaviours:
  - An event is held until the script's `load`, then sent once with its data.
  - Events are sent straight through once the tracker exists.
  - A script `error` drops held events and queues nothing afterwards.
  - Setting consent to `false` drops held events.
  - Nothing is queued before injection or without a website id.
  - A rejected `track` promise is swallowed. The test waits one macrotask to confirm no unhandled rejection.
- A final `describe` block covers error reporting with Faro off. This is the state of a visitor with telemetry disabled. The prompt cuts off inside its header comment.

## Relationships
The only import from the repo is `useObservabilityStore`. Each test gets a fresh Pinia from `createPinia`/`setActivePinia`. The file has no dependency-graph neighbors.

## Notes
- `beforeEach` calls `vi.clearAllMocks()` and `document.head.replaceChildren()`. The `setUmamiConsent` block also clears `localStorage`. The `trackUmamiEvent` block deletes `globalThis.umami`.
- `vi.stubEnv` sets the env vars per test. The suite never visibly calls `vi.unstubAllEnvs`, so cleanup may depend on Vitest config.
- The rejected-send test uses a plain function instead of `vi.fn`. A spy follows its returned promise and would mark the rejection as handled.
- The `excludeHash` test records the reason in a comment: a mailed link's one-time token rides in `#token=`, and Umami would otherwise record it.
- `readyStore()` stubs `VITE_UMAMI_SRC` twice. This is a harmless duplicate.
