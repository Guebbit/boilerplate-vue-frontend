---
source: tests/unit/infrastructure/observability/store-faro.spec.ts
generated_at: 2026-12-19T06:39:38.882468+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/observability/store-faro.spec.ts

## Purpose
Unit tests for the Faro-enabled half of `src/infrastructure/observability/store.ts`. A sibling spec, `observability.spec.ts`, covers the disabled state. This file covers the repo's own mapping: the config passed to `initializeFaro`, the one-shot init promise, consent handling and telemetry sanitising. Both Faro SDKs are mocked at the module boundary, so the tests assert only this repo's arguments and never the SDKs' behaviour.

## Key elements
- **Mocks**
  - `vi.mock('@grafana/faro-web-sdk')` replaces `initializeFaro` and the seven instrumentation classes. A `namedInstrumentation(name)` helper builds each one as a `vi.fn` function that sets `this.name`, so tests can read back which instrumentations were built.
  - `vi.mock('@grafana/faro-web-tracing')` stubs `TracingInstrumentation`. It pushes its constructor options into the `tracingOptions` array.
  - `fakeFaro` is the object `initializeFaro` returns. It has `api.pushError`, `instrumentations.add/remove`, `pause` and `unpause`.
- **`beforeEach` / `afterEach`**
  - `beforeEach` sets a fresh Pinia and stubs the env vars `VITE_FARO_URL`, `VITE_FARO_APP_NAME`, `VITE_FARO_APP_VERSION`, `VITE_FARO_ENVIRONMENT`, `VITE_API_URL` and `VITE_UMAMI_WEBSITE_ID`. It also clears `tracingOptions`.
  - `afterEach` calls `vi.clearAllMocks()`.
- **`bootInstrumentations()`** returns the instrumentation names from the last `initializeFaro` call.
- **`describe('Faro before consent')`** checks that:
  - Faro is not loaded while consent is denied or unknown.
  - Boot uses Errors, Console, CSP, View, WebVitals, Performance and Tracing, with no Navigation.
  - `sessionTracking` is disabled and nothing is written to `sessionStorage`.
- **`describe('setFaroConsent')`** checks that:
  - Consent boots Faro once and calls `unpause`.
  - A repeated grant is idempotent.
  - Withdrawal calls `pause` and never touches `instrumentations.add` or `instrumentations.remove`.
  - Re-granting unpauses without a second boot.
  - A withdrawal that lands while Faro is still loading pauses and never unpauses.
  - The call is a no-op when `VITE_FARO_URL` is empty.
- **`describe('initFaro')`** checks that:
  - It resolves `true` and sets `faroReady`.
  - The config passes `url`, `app` and `ignoreUrls`.
  - `propagateTraceHeaderCorsUrls` matches the API origin and no other origin.
  - Concurrent calls share a single init.
  - A failed init resolves `false` without throwing and is retried on the next call.
  - It resolves `false` when no collector is configured.
  - `beforeSend` is `stripTokensFromTelemetry`.
- **`describe('stripSensitiveUrlParts')`** starts the tests for the URL-sanitising helper. The rest of the file is not shown here.

## Relationships
- Imports `useObservabilityStore`, `stripSensitiveUrlParts` and `stripTokensFromTelemetry` from the store module under test (`src/infrastructure/observability/store.ts`, imported through the `@/` alias).
- Imports `asStub` from `tests/support/stub.ts` to type the `initializeFaro` mock call arguments.
- Imports `aProblem` from `tests/support/unit/fixtures.ts`. In the visible portion it is not yet used.
- `scripts/eslint/no-hover-only.ts` and `scripts/eslint/template-elements.ts` are not imported by this file. The mock comments mention a lint rule that rejects classes holding only a field or a constructor, which is why the mocks are written as `function` expressions.

## Notes
- `vi.mock` is hoisted above `tracingOptions`. The tracing mock therefore reads its options inside the constructor body, not at factory time, to avoid a temporal-dead-zone error.
- The tests use `vi.dynamicImportSettled()` rather than `flushPromises`, because the store boots Faro through real dynamic imports and one macrotask may not be enough.
- `faroInstrumentations.remove` is asserted never to be called. The SDK's `remove` only removes the last instrumentation added, so withdrawing consent pauses the transport instead.
- Token stripping matters because one-time email tokens arrive as `?token=` query params and are the only credential for their action.
