---
source: tests/unit/infrastructure/observability/store-faro.spec.ts
generated_at: 2026-12-14T09:07:26.226411+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/observability/store-faro.spec.ts

## Purpose
Unit tests for the Faro-enabled half of `src/infrastructure/observability/store.ts`. The disabled state is covered elsewhere (`observability.spec.ts`). This file covers the repo's own mapping: the config handed to `initializeFaro`, the one-shot init promise, consent handling, and URL/token sanitising. Both Grafana SDKs are mocked at the module boundary, so only this repo's arguments are asserted, not SDK behaviour.

## Key elements
- **`faroApi`, `faroInstrumentations`, `fakeFaro`, `initializeFaro`**: spies standing in for the object `initializeFaro` returns (`api.pushError`, `instrumentations.add/remove`, `pause`, `unpause`).
- **`namedInstrumentation(name)`**: builds a `vi.fn` constructor, written as a function expression rather than a class (a class with only a field is rejected by lint). It lets specs read back which instrumentations were built.
- **`vi.mock('@grafana/faro-web-sdk')`**: replaces `initializeFaro` and the seven named instrumentation classes.
- **`vi.mock('@grafana/faro-web-tracing')`**: a `TracingInstrumentation` stub that pushes its constructor options into `tracingOptions`. Options are read in the body because `vi.mock` hoists above `tracingOptions` and factory-time evaluation would hit the temporal dead zone.
- **`bootInstrumentations()`**: returns the instrumentation names from the last `initializeFaro` call.
- **`beforeEach`**: sets a fresh Pinia and stubs the `VITE_FARO_*`, `VITE_API_URL` and `VITE_UMAMI_WEBSITE_ID` env vars.
- **`describe('Faro before consent')`**: Faro is not loaded while consent is denied. The boot set is Errors, Console, CSP, View, WebVitals, Performance and Tracing, with no Navigation. Session tracking is disabled and nothing is written to `sessionStorage`.
- **`describe('setFaroConsent')`**:
  - Consent boots once and unpauses the transport.
  - Repeated grants are idempotent.
  - Withdrawal pauses the transport and never touches `instrumentations.add/remove`.
  - Re-granting unpauses without re-booting.
  - A withdrawal that lands while Faro is still loading pauses and never unpauses.
  - It is a no-op when Faro is disabled by configuration.
- **`describe('initFaro')`**:
  - Resolves `true` and sets `faroReady`.
  - Passes `url`, `app` (name, version, environment) and `ignoreUrls` from the env.
  - Builds a `propagateTraceHeaderCorsUrls` regex that matches the API origin and not others.
  - Initialises once however many callers race.
  - Resolves `false` without throwing on failure, and retries on the next call.
  - Resolves `false` and calls nothing when no collector URL is set.
  - Passes `stripTokensFromTelemetry` as `beforeSend`.
- **`describe('stripSensitiveUrlParts')`**: begins with a test that drops the query string and fragment from an absolute URL. The rest of the file is not shown here.

## Relationships
- `tests/support/stub.ts`: `asStub` casts the mock call arguments in `bootInstrumentations`.
- `tests/support/unit/fixtures.ts`: `aProblem` is imported, presumably for the error-normalisation specs in the part of the file not shown.
- `scripts/eslint/no-hover-only.ts` and `scripts/eslint/template-elements.ts`: no direct interaction is visible in the shown content. The comments cite lint rules, with the class-with-only-a-field rule behind the function-expression constructors, but they don't say which rule or file.

## Notes
- Specs use `await vi.dynamicImportSettled()` rather than `flushPromises` where Faro is loaded through real dynamic imports, since one macrotask may fall short.
- Withdrawing consent pauses the transport rather than removing instrumentations. The SDK's `remove` only takes out the last instrumentation added, so the tests assert `remove` and `add` are never called.
- Failed init is deliberately not cached. A transient failure, such as a flaky CDN serving a dynamic import, must not block later `initFaro()` calls.
- `vi.clearAllMocks()` runs in `afterEach`.
- The code under test is `useObservabilityStore`, `stripSensitiveUrlParts` and `stripTokensFromTelemetry` from `@/infrastructure/observability/store.ts`.
