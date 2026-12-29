---
source: src/infrastructure/observability/config.ts
source_sha256: 942f3bf83d5ca64fd96555ea75c72ffea353c5776c7982a64352e5e0b1964ffa
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:52:52.355503+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/observability/config.ts

## Purpose
Pure environment-variable readers for the two telemetry back-ends, Grafana Faro (frontend tracing and errors) and Umami (analytics). Each reader returns `undefined` when its required variable is unset. That is the single opt-in switch `store.ts` checks. A build with neither back-end configured ships the code but calls nothing.

## Key elements
- `FaroConfig`: shape passed to `initializeFaro()`. Its fields are `url`, `appName`, `appVersion`, `environment`, `propagateTo` (`RegExp[]`) and `ignoreUrls` (`(string | RegExp)[]`).
- `UmamiConfig`: `{ src, websiteId }`, used to inject the tracker script.
- `readFaroConfig()`: returns `undefined` if `FARO_URL` is unset or blank. Otherwise it builds the config with these defaults:
  - `appName` defaults to `'frontend'`.
  - `appVersion` defaults to `__APP_VERSION__`.
  - `environment` defaults to `import.meta.env.MODE`.
  - `propagateTo` comes from the API URL.
  - `ignoreUrls` is `[url, ...umamiOriginPattern()]`.
- `readUmamiConfig()`: returns `undefined` unless both `UMAMI_WEBSITE_ID` and `UMAMI_SRC` are set. Either one missing is treated as a misconfiguration and analytics stays off.
- `readUmamiRequireConsent()`: returns `false` only when the value is exactly `false`, ignoring case and surrounding whitespace. Anything else, or unset, returns `true`. Mirrors the backend's `NODE_ANALYTICS_REQUIRE_CONSENT`.
- `originToRegExp(origin)`: builds an anchored RegExp for an origin. It strips trailing slashes and escapes regex metacharacters. The origin must be followed by `/`, `?`, `#` or the end of the string, so `localhost:30001` and `api.example.com.evil.com` don't match.
- `umamiOriginPattern()` (private): extracts the origin from the Umami `src` with a regex rather than `new URL()`, so a malformed value can't throw. Returns `[]` if analytics is off or no origin is found.
- `propagationTargets(apiUrl)` (private): returns `[originToRegExp(apiUrl)]`, or `[]` when the API URL is empty (same origin).

## Relationships
- Imports `readApiUrl` and `runtimeValue` from `@/infrastructure/runtime-config`.
  - `runtimeValue` supplies the runtime value for each key.
  - `readApiUrl` supplies the API URL, which is reused so the API can link its spans to browser fetch/XHR traces.
- The module doc names `store.ts` as the consumer that checks for `undefined`.

## Notes
- Every variable is resolved the same way: `runtimeValue('KEY')` first, then the build-time `import.meta.env.VITE_*` value, trimmed. Runtime config therefore takes precedence over build-time config.
- In `readFaroConfig`, optional fields use `||`, so an empty runtime value falls through to the build-time value. The required `FARO_URL`, `UMAMI_WEBSITE_ID` and `UMAMI_SRC` use `??`.
- String entries in `ignoreUrls` are compared by exact equality, not as prefixes. The collector URL is therefore a string, while Umami needs a RegExp. Its beacon goes to `/api/send` under the configured origin, not to the script URL.
- Telemetry endpoints are excluded from instrumentation so that reporting doesn't produce its own traces.
- `propagateTo` is empty for a same-origin API, because OpenTelemetry propagates to the page's own origin by default.
- Cross-origin propagation links the API's span to the browser's span. It does not join the trace.
