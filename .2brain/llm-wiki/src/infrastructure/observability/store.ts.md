---
source: src/infrastructure/observability/store.ts
source_sha256: 13ab61f9a02f641232b1764af49134a154fb0558cf4db9016ed61385f6486736
context_sha256: db7a32aaf1f6be7c4256e403080ed2dd6e74841295608cadecd7e337777ee129
generated_at: 2026-12-14T10:00:09.060304+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/observability/store.ts

## Purpose
A Pinia store (`useObservabilityStore`) that puts two independent, lazily-initialized telemetry SDKs behind one API: Grafana Faro (errors, tracing, web-vitals) and Umami (product analytics). The browser talks only to Grafana Alloy's Faro receiver, which fans out to Loki, Tempo and Prometheus. A single store avoids init-order problems and can be called from components as well as non-setup contexts (stores, router), provided the call is inside a function. Both SDKs are consent-gated, and neither is ever told who the visitor is (`setUser` and `identify` are never called).

## Key elements
- `useObservabilityStore`: the Pinia setup store (id `observability`). Its visible state is:
  - `faroReady` and `umamiReady`: reactive flags.
  - `pending`: a non-reactive queue of Umami custom events requested after the tracker was injected but before its script ran.
  - `queueClosed`: set once the script has loaded or failed, after which nothing is queued.
  - `faro`: the Faro instance handle, kept outside reactive state.
  - `faroInitPromise`: lets concurrent init calls share one boot.
  - `faroConsent`: remembers the current consent so a change during loading is applied as soon as Faro exists.
- `stripSensitiveUrlParts(url)`: drops the query string and fragment from a URL. If `new URL` cannot parse the value, it falls back to splitting on `#` and `?`.
- `stripTokensFromTelemetry(item)`: Faro `beforeSend` hook. It redacts URLs in `meta.page.url`, in span `url.full` and `http.url` attributes, and in event attributes, and it never drops an item. This removes one-time email tokens passed as `#token=` fragments, and customer data such as a staff `?email=` filter.
- `stripEventUrls` (internal): cleans the following event attributes:
  - `fromUrl` and `toUrl`.
  - `name` on `faro.performance.*` events.
  - `blockedURI`, `documentURI`, `referrer` and `sourceFile` on `securitypolicyviolation` events. These are split on `#` or `?` instead of parsed, because they are often keywords or empty.
- `spanAttributes` and `stripSpanUrlAttribute` (internal): walk the OTLP payload (resource → scope → span → attributes) and redact URL attributes in place.
- `asApiRejectEnvelope` and `describeApiRejectError` (internal): recognise the RFC 9457 rejection shape that `onResponseReject` in `src/infrastructure/http/interceptors.ts` produces (numeric `status` plus an `errors` array). They name it like `HTTP 401 UNAUTHORIZED GET /account`, so Faro groups these errors instead of showing `[object Object]`.
- `UmamiEventData`: exported type for flat string or number event properties.
- A global `umami` declaration: the tracker object, absent before its script runs or when it is blocked.
- `setUmamiOptOut`: writes or clears the `localStorage` key that the Umami tracker checks before each send, using `writeJson`.

## Relationships
- `scripts/lighthouse/evaluate.ts` is a graph neighbor. No interaction with it is visible in the shown portion of the file.

## Notes
- Consent rules:
  - Before consent, Faro is not loaded at all. `setFaroConsent(true)` boots it with no session id. Withdrawal pauses its transport, and a later grant unpauses it.
  - Umami loads after `setUmamiConsent`, or for a visitor never asked when the build sets `VITE_UMAMI_REQUIRE_CONSENT=false`. A "no" always silences it.
  - The module doc gives ePrivacy Art. 5(3) and the WP29 and EDPB guidance as the reason Faro follows consent.
- Umami records pageviews itself, including SPA route changes. The app sends only browser-side custom events through `trackBrowsing` and `trackUmamiEvent`, and only after consent. Business facts are reported by the backend.
- The URL-stripping logic mutates telemetry items in place, so any new URL-bearing field must be added there to avoid leaking tokens or personal data.
