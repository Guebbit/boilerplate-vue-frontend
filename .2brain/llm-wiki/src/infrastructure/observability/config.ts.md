---
source: src/infrastructure/observability/config.ts
source_sha256: 942f3bf83d5ca64fd96555ea75c72ffea353c5776c7982a64352e5e0b1964ffa
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:08:20.418901+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/observability/config.ts

## Purpose
Pure environment-variable readers for the two telemetry back-ends, Grafana Faro (frontend tracing/RUM) and Umami (analytics). Each reader returns `undefined` when its required variable is unset. That is the single opt-in switch `store.ts` checks. A build with neither back-end configured ships the code but calls nothing.

## Key elements
- `FaroConfig`: the shape passed to `initializeFaro()`. Its fields are `url`, `appName`, `appVersion`, `environment`, `propagateTo` (`RegExp[]`) and `ignoreUrls` (`(string | RegExp)[]`).
- `UmamiConfig`: `{ src, websiteId }`, used to inject the tracker script.
- `originToRegExp(origin)`: builds a RegExp anchored to an origin.
  - It strips trailing slashes and escapes regex metacharacters.
  - The match must be followed by `/`, `?`, `#` or end of string, so `localhost:30001` and `api.example.com.evil.com` don't match.
  - A path in the origin (e.g. `https://host/api`) is allowed.
- `readUmamiConfig()`: returns `{ src, websiteId }`, or `undefined` if either `UMAMI_WEBSITE_ID` or `UMAMI_SRC` is missing or blank.
- `readUmamiRequireConsent()`: returns `false` only when the value is exactly `false`, compared case-insensitively. Anything else, including unset, returns `true`, so consent is required by default. The comment says this mirrors the backend's `NODE_ANALYTICS_REQUIRE_CONSENT`.
- `readFaroConfig()`: returns `undefined` if `FARO_URL` is unset or blank. Otherwise it fills in the config with these defaults:
  - `appName` defaults to `'frontend'`.
  - `appVersion` defaults to `__APP_VERSION__`.
  - `environment` defaults to `import.meta.env.MODE`.
  - `propagateTo` comes from the API URL.
  - `ignoreUrls` is `[url, ...umamiOriginPattern()]`.
- `umamiOriginPattern()` and `propagationTargets()` are module-private helpers.
  - `umamiOriginPattern()` extracts the Umami origin with a regex rather than `new URL()`, so a malformed `VITE_UMAMI_SRC` can't crash Faro. It returns `[]` when analytics is off or the origin isn't recognisable.
  - `propagationTargets()` returns `[]` for an empty API URL and one anchored pattern otherwise.

## Relationships
- Imports `runtimeValue` and `readApiUrl` from `@/infrastructure/runtime-config`.
  - `runtimeValue(name)` is checked first, then the build-time `import.meta.env.VITE_*` value is the fallback.
  - `readApiUrl()` is reused as the HTTP client's API URL for `propagateTo`.
- The module doc names `store.ts` as the consumer that treats an `undefined` result as "telemetry off". The graph lists no direct neighbors.

## Notes
- Value precedence is runtime value, then `VITE_*` value (trimmed), then default. The optional Faro fields use `||`, so an empty runtime value also falls through. The required fields use `??`.
- `ignoreUrls` string entries are compared by exact equality, never as a prefix. The collector URL is therefore exact, and Umami needs a RegExp.
- Faro and Umami's own telemetry requests are excluded so that reporting doesn't generate its own traces. The Umami beacon goes to `/api/send` under the configured origin, not to the script URL.
- An empty `propagateTo` means a same-origin API, which OpenTelemetry already propagates to by default. A cross-origin API gets a `traceparent` header. The API links its span to the browser's rather than joining the trace.
- Analytics needs both the website id and `src`. If only one is set, analytics stays off.
