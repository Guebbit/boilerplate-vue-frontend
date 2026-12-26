---
source: tests/unit/infrastructure/observability/store-faro.spec.ts
source_sha256: a0bb054baf2048dbc4a392017e9157cbabb550d48d19e09a372add3f98d706c9
context_sha256: fa8691e85ba35c07eed252b365477419518933de666ab876cecbcb54dc1ccfb6
generated_at: 2026-12-24T23:55:38.930145+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/observability/store-faro.spec.ts

## Purpose
Unit tests for the Faro-enabled half of `src/infrastructure/observability/store.ts`. The disabled state is covered in `observability.spec.ts`. This file covers the repo's own mapping: the config passed to `initializeFaro`, the one-shot init promise, consent handling and the token-stripping hook. Both Grafana SDKs are mocked at the module boundary, so the tests assert only this repo's arguments and never the SDKs' behaviour.

## Key elements
- **Module mocks**
  - `@grafana/faro-web-sdk` is mocked with `initializeFaro` and named stand-ins for the instrumentation classes. These are built by `namedInstrumentation`, which returns a `vi.fn` function expression rather than a class because of a lint rule.
  - `@grafana/faro-web-tracing` is mocked so `TracingInstrumentation` pushes its constructor options into `tracingOptions`.
- **`fakeFaro`**: the object `initializeFaro` returns. It holds `api.pushError`, an `instrumentations` registry (`add` and `remove`), and `pause` and `unpause`.
- **`beforeEach` / `afterEach`**: set a fresh Pinia, clear `tracingOptions`, and stub the `VITE_FARO_*`, `VITE_API_URL` and `VITE_UMAMI_WEBSITE_ID` env vars. `afterEach` runs `vi.clearAllMocks()`.
- **`bootInstrumentations()`**: reads the instrumentation names from the last `initializeFaro` call.
- **`describe('Faro before consent')`**
  - Faro is not loaded while consent is unknown or denied.
  - The boot list is Errors, Console, CSP, View, WebVitals, Performance and Tracing, with no Navigation.
  - `sessionTracking` is disabled and nothing is written to `sessionStorage`.
- **`describe('setFaroConsent')`**
  - Granting consent boots once and unpauses the transport.
  - A second grant is idempotent.
  - Withdrawal pauses the transport and never calls `instrumentations.add` or `remove`.
  - Re-granting unpauses without booting again.
  - A withdrawal that lands while Faro is still loading pauses and never unpauses.
  - The call is a no-op when `VITE_FARO_URL` is empty.
- **`describe('initFaro')`**
  - Resolves `true` and sets `faroReady`.
  - Passes `url`, `app` (name, version, environment) and `ignoreUrls` to the SDK.
  - Builds a `propagateTraceHeaderCorsUrls` regex that matches the API origin and no other.
  - Initialises once however many callers race.
  - Resolves `false` and retries on the next call after a failed attempt.
  - Resolves `false` with no collector configured.
  - Passes `stripTokensFromTelemetry` as `beforeSend`.
- **`describe('stripSensitiveUrlParts')`**: starts with a test that it drops the query string and fragment from an absolute URL. The rest of this block is not shown.

## Relationships
- Imports the store under test (`useObservabilityStore`, `stripSensitiveUrlParts`, `stripTokensFromTelemetry`) from `src/infrastructure/observability/store.ts`. This module is not among the listed graph neighbors.
- Uses `asStub` from `tests/support/stub.ts` to type the `initializeFaro` mock call arguments.
- Imports `aProblem` from `tests/support/unit/fixtures.ts`. Its use is not visible in the shown portion.
- `scripts/eslint/no-hover-only.ts` and `scripts/eslint/template-elements.ts` are lint-rule neighbors. The file shows no direct interaction with them. The comments only refer to a lint rule that rejects classes holding just a field or constructor.

## Notes
- `vi.mock` is hoisted above the `tracingOptions` declaration. The tracing mock therefore reads and records options inside the constructor body, because evaluating them at factory time would hit the temporal dead zone.
- Tracing and Faro mocks use a plain `function` because the store calls them with `new` and an arrow function cannot be used that way.
- Tests that need the real dynamic imports to finish use `vi.dynamicImportSettled()` instead of `flushPromises`, which waits only one macrotask and may fall short.
- A failed init must not be cached. A rejected attempt resolves `false` and the next `initFaro()` retries.
- Consent withdrawal pauses the transport rather than removing instrumentations. The Faro SDK's `remove` only takes out the last instrumentation added.
