---
source: src/infrastructure/observability/store.ts
source_sha256: e9e1ba82fed1d29a54c36340a32ec86455a65acfa9d0519ab1b10c6eeabb7f24
context_sha256: db7a32aaf1f6be7c4256e403080ed2dd6e74841295608cadecd7e337777ee129
generated_at: 2026-12-29T05:53:03.582960+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/observability/store.ts

## Purpose
A Pinia store (`useObservabilityStore`) that puts two independent, lazily initialised telemetry SDKs behind one API. Grafana Faro handles errors, tracing and web-vitals. Umami handles product analytics. The browser talks only to Grafana Alloy's Faro receiver, and Alloy fans out to Loki, Tempo and Prometheus. Using a store avoids init-order problems with module-level singletons. It can be called from components and from non-setup contexts such as stores and the router, as long as the call is inside a function. Both SDKs are consent-gated.

## Key elements
- **`useObservabilityStore`**: the Pinia setup store (id `observability`). The visible part holds:
  - `faroReady` and `umamiReady` refs.
  - A non-reactive `pending` queue of Umami custom events requested before the tracker script ran.
  - A `queueClosed` flag, set once the script has loaded or failed.
  - Non-reactive Faro handles: `faro`, `faroInitPromise` (so concurrent inits share one boot) and `faroConsent`. `faroConsent` is remembered so a consent change during loading is applied once Faro is up.
- **`UmamiEventData`**: type for the properties of a custom event, a flat record of string or number values.
- **Global `umami` declaration**: the tracker object, set by Umami's script. It is absent before the script runs or when blocked.
- **`stripSensitiveUrlParts(url)`**: drops the query and fragment from a URL. If the value can't be parsed, it falls back to splitting on `#` or `?`.
- **`stripTokensFromTelemetry(item)`**: the Faro `beforeSend` hook. It redacts URLs in place and never drops an item. It covers:
  - `meta.page.url`.
  - `url.full` and `http.url` span attributes in OTLP trace payloads.
  - Event attributes, via `stripEventUrls`:
    - `fromUrl` and `toUrl`.
    - `name` on `faro.performance*` events.
    - `blockedURI`, `documentURI`, `referrer` and `sourceFile` on `securitypolicyviolation` events.
- **`asApiRejectEnvelope` / `describeApiRejectError`**: narrow a thrown value to the RFC 9457 rejection shape from `http/interceptors.ts`. This shape has `status` and `errors[]`, plus optional `requestId`, `traceparent`, `method` and `path`. They also build a groupable name such as `HTTP 401 UNAUTHORIZED GET /account` for captured exceptions. The code mentions `captureException`, but it is not in the visible part of the file.
- **`setUmamiOptOut`** (private): writes or clears the `BROWSER_STORAGE_NAME.umamiDisabled` localStorage key that Umami's tracker checks before sending. It uses `writeJson`.

The module doc also names `setUmamiConsent`, `setFaroConsent`, `trackUmamiEvent` and `trackBrowsing`. Their implementations are not in the visible portion.

## Relationships
- Imports config readers (`readFaroConfig`, `readUmamiConfig`, `readUmamiRequireConsent`) from `observability/config.ts`.
- Imports storage helpers from `browser-storage.ts` and `utils/safe-storage.ts`, and the logger from `utils/logger.ts`.
- Imports the `Faro` and `TransportItem` types from `@grafana/faro-web-sdk`.
- Its docs refer to `analytics-consent.ts` (`trackBrowsing`) and `http/interceptors.ts` (the rejection shape).
- `scripts/lighthouse/evaluate.ts` is a graph neighbor. The visible code shows no direct interaction with it.

## Notes
- Before consent, Faro is not loaded at all. `setFaroConsent(true)` boots it with no session id. Withdrawal pauses its transport, and a later grant unpauses it.
- Umami loads after consent, or for a never-asked visitor when `VITE_UMAMI_REQUIRE_CONSENT=false`. An explicit "no" always silences it.
- Neither SDK is given a user identity: Faro's `setUser` and Umami's `identify` are never called. This is a deliberate data-minimisation choice (GDPR).
- Umami records pageviews itself, including SPA route changes. Custom events come only from the browser, after consent. Business facts are reported by the backend.
- The `securitypolicyviolation` fields are split on `#` or `?` instead of parsed with `new URL`, because `blockedURI` is often a keyword like `inline` or `eval` and `referrer` is often empty.
- Further background is in `docs/operate/observability.md` and `docs/operate/umami.md`.
