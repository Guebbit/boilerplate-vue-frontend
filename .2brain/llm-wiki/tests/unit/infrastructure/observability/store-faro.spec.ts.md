---
source: tests/unit/infrastructure/observability/store-faro.spec.ts
source_sha256: a0bb054baf2048dbc4a392017e9157cbabb550d48d19e09a372add3f98d706c9
context_sha256: fa8691e85ba35c07eed252b365477419518933de666ab876cecbcb54dc1ccfb6
generated_at: 2026-12-15T05:34:24.506479+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/observability/store-faro.spec.ts

## Purpose
Unit tests for the Faro-enabled half of `src/infrastructure/observability/store.ts`. The disabled state is covered in `observability.spec.ts`. This file covers the repo's own logic: the config object passed to `initializeFaro`, the one-shot init promise, consent handling and token stripping. The Faro SDKs are mocked at the module boundary, so the tests assert only the arguments this repo passes and not SDK behaviour.

## Key elements
- **SDK mocks**
  - `vi.mock('@grafana/faro-web-sdk')` stubs `initializeFaro` and the seven instrumentation classes. Each class is built by `namedInstrumentation(name)`, a `vi.fn` function expression that sets `this.name`.
  - `vi.mock('@grafana/faro-web-tracing')` stubs `TracingInstrumentation`. It pushes its constructor options into `tracingOptions`.
  - `fakeFaro` is the object `initializeFaro` returns. It has `api.pushError`, `instrumentations.add`/`remove`, `pause` and `unpause`.
- **`beforeEach` / `afterEach`**
  - `beforeEach` sets a fresh Pinia and stubs the `VITE_FARO_*`, `VITE_API_URL` and `VITE_UMAMI_WEBSITE_ID` env vars.
  - `afterEach` calls `vi.clearAllMocks()`.
- **`bootInstrumentations()`**: reads the instrumentation names from the last call to the mocked `initializeFaro`.
- **`describe('Faro before consent')`**
  - Faro is not loaded while consent is unknown or denied.
  - The boot set is Errors, Console, CSP, View, WebVitals, Performance and Tracing, with no Navigation.
  - Session tracking is disabled and nothing is written to `sessionStorage`.
- **`describe('setFaroConsent')`**
  - Consent boots Faro once and calls `unpause`.
  - A second grant is idempotent.
  - Withdrawal calls `pause` and never touches `instrumentations.add` or `remove`.
  - Re-granting unpauses without booting again.
  - A withdrawal that lands while Faro is still loading pauses and never unpauses.
  - It is a no-op when `VITE_FARO_URL` is empty.
- **`describe('initFaro')`**
  - It resolves `true` and sets `faroReady`.
  - It passes `url`, `app` (name, version, environment) and `ignoreUrls` to the SDK.
  - Trace headers are propagated to the API origin through the `propagateTraceHeaderCorsUrls` regex.
  - Concurrent callers share one init.
  - A failed attempt resolves `false` without throwing and is retried on the next call.
  - It resolves `false` without calling the SDK when no collector URL is set.
  - `beforeSend` is `stripTokensFromTelemetry`.
- **`describe('stripSensitiveUrlParts')`**: tests of this exported helper, which drops the query string and fragment from URLs. The visible portion of the file ends partway through these tests.
- **Imports under test**: `useObservabilityStore`, `stripSensitiveUrlParts` and `stripTokensFromTelemetry` from `src/infrastructure/observability/store.ts` (imported via the `@/` alias).

## Relationships
- `tests/support/stub.ts` supplies `asStub`, used to type the mocked `initializeFaro` call arguments in `bootInstrumentations`.
- `tests/support/unit/fixtures.ts` supplies `aProblem`, a fixture imported for the error-normalisation tests.
- `scripts/eslint/no-hover-only.ts` and `scripts/eslint/template-elements.ts` are lint rules in the dependency graph. The spec does not import them. The only visible link is the comments saying some constructs, such as a class holding only a field or constructor, are written as functions to satisfy the repo's lint.

## Notes
- The mock factory for `@grafana/faro-web-tracing` reads `tracingOptions` inside the constructor body. `vi.mock` is hoisted above the `tracingOptions` declaration, so reading it at factory time would hit the temporal dead zone.
- The mocks use `function` expressions because arrows can't be used with `new` and the lint rejects classes holding only a field or constructor.
- Tests that assert Faro is *not* loaded use `vi.dynamicImportSettled()` instead of `flushPromises`, which waits only one macrotask and may fall short of the real dynamic imports.
- Withdrawing consent pauses the transport and doesn't remove instrumentations. The SDK's `remove` only takes out the last instrumentation added.
- A failed init must not be cached, so a transient failure doesn't block later `initFaro()` calls.
- `stripTokensFromTelemetry` exists to keep one-time email tokens, which arrive as `?token=` query params, out of every shipped event.
