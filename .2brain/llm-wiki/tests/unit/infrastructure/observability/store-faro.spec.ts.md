---
source: tests/unit/infrastructure/observability/store-faro.spec.ts
generated_at: 2026-12-14T12:22:45.696272+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/observability/store-faro.spec.ts

## Purpose
Unit tests for the Faro-enabled half of `src/infrastructure/observability/store.ts`. The disabled state is covered in `observability.spec.ts`. This file covers the repo's own mapping: the config object passed to `initializeFaro`, the one-shot init promise, consent handling and error normalisation. Both Grafana SDKs are mocked at the module boundary, so the tests assert only what this repo passes to them, not how the SDKs behave.

## Key elements
- **Mocks**
  - `faroApi`, `faroInstrumentations`, `fakeFaro` and `initializeFaro` are `vi.fn` stand-ins for the Faro instance. `fakeFaro` exposes `api`, `instrumentations`, `pause` and `unpause`.
  - `vi.mock('@grafana/faro-web-sdk')` replaces each instrumentation class with `namedInstrumentation(name)`, a `vi.fn` function that sets `this.name`.
  - `vi.mock('@grafana/faro-web-tracing')` replaces `TracingInstrumentation` and pushes its constructor options into `tracingOptions`.
- **`beforeEach` / `afterEach`**
  - `beforeEach` sets a fresh active Pinia, clears `tracingOptions`, and stubs the `VITE_FARO_*`, `VITE_API_URL` and `VITE_UMAMI_WEBSITE_ID` env vars.
  - `afterEach` calls `vi.clearAllMocks()`.
- **`bootInstrumentations()`** returns the instrumentation names from the last `initializeFaro` call.
- **`describe('Faro before consent')`** covers three cases:
  - Faro is not loaded while consent is unknown or denied.
  - The boot set is Errors, Console, CSP, View, WebVitals, Performance and Tracing, with no Navigation.
  - Session tracking is disabled, so nothing is written to `sessionStorage`.
- **`describe('setFaroConsent')`** covers these cases:
  - Boots once and unpauses the transport on consent.
  - A second grant is idempotent.
  - Withdrawal pauses the transport and never calls `instrumentations.add` or `remove`.
  - Re-granting unpauses without booting again.
  - A withdrawal that lands while Faro is still loading pauses and never unpauses.
  - It is a no-op when `VITE_FARO_URL` is empty.
- **`describe('initFaro')`** covers these cases:
  - Resolves `true` and sets `faroReady`.
  - Passes `url`, `app` and `ignoreUrls` from the env vars to the SDK.
  - Builds a `propagateTraceHeaderCorsUrls` pattern that matches the API origin and not other origins.
  - Concurrent callers share a single `initializeFaro` call.
  - A failed init resolves `false` without throwing, and the next call retries.
  - Resolves `false` with no collector URL configured.
  - Passes `stripTokensFromTelemetry` as `beforeSend`.
- **`describe('stripSensitiveUrlParts')`** is the next block, and it starts with a case on dropping the query string and fragment from an absolute URL. The rest of the file is not shown here.

## Relationships
- Tests `useObservabilityStore`, `stripSensitiveUrlParts` and `stripTokensFromTelemetry`, imported from `src/infrastructure/observability/store.ts`. That file is the unit under test but is not one of this file's graph neighbors.
- `tests/support/stub.ts` provides `asStub`, used to type the mock call arguments.
- `tests/support/unit/fixtures.ts` provides `aProblem`.
- `scripts/eslint/no-hover-only.ts` and `scripts/eslint/template-elements.ts` are lint-rule neighbours in the graph. Nothing in the visible code uses them directly. The comments do mention a lint rule that rejects classes holding only a field or constructor.

## Notes
- `vi.mock` is hoisted above the file's top-level variables. The tracing mock therefore reads `options` inside the constructor body, because anything evaluated at factory time would hit the temporal dead zone for `tracingOptions`.
- Instrumentation mocks are `function` expressions rather than classes. An arrow function can't be used with `new`, and the lint rejects classes holding only a field or constructor.
- Consent withdrawal pauses the transport instead of removing instrumentations. The SDK's `remove` only removes the last instrumentation added.
- Tests that expect Faro not to load wait with `vi.dynamicImportSettled()`, because `flushPromises` waits only one macrotask and may not be enough.
- A failed init is not cached. A transient failure, such as a flaky CDN serving a dynamic import, doesn't block later `initFaro()` calls.
- The token-stripping `beforeSend` hook exists because one-time email tokens arrive as `?token=` query params and are the only credential for their action.
