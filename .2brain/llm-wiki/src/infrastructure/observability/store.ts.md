---
source: src/infrastructure/observability/store.ts
source_sha256: e9e1ba82fed1d29a54c36340a32ec86455a65acfa9d0519ab1b10c6eeabb7f24
context_sha256: db7a32aaf1f6be7c4256e403080ed2dd6e74841295608cadecd7e337777ee129
generated_at: 2026-12-29T05:08:32.144069+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/observability/store.ts

## Purpose
A Pinia store (`useObservabilityStore`) that puts two independent, lazily initialised telemetry SDKs behind one API. Grafana Faro handles errors, tracing and web-vitals. Umami handles product analytics. The browser only talks to Grafana Alloy's Faro receiver, and Alloy fans out to Loki, Tempo and Prometheus. Using a store avoids init-order problems, so it can be called from components and from non-setup contexts such as stores and the router, as long as the call is inside a function. Both SDKs are consent-gated and neither is ever told who the visitor is.

## Key elements
- `useObservabilityStore`: the Pinia setup store (id `observability`). The visible part holds:
  - `faroReady` and `umamiReady` refs.
  - A non-reactive `pending` queue of Umami custom events requested after the tracker script was injected but before it ran.
  - A `queueClosed` flag.
  - Module-scoped handles: `faro`, `faroInitPromise` (shares one boot among concurrent callers) and `faroConsent` (remembers consent changes made while Faro is still loading).
- `stripSensitiveUrlParts(url)`: returns `origin + pathname` and drops the query and fragment. If `new URL` throws, it falls back to splitting on `#` or `?`.
- `stripTokensFromTelemetry(item)`: the Faro `beforeSend` hook. It redacts URLs in place and never drops an item. It covers:
  - `meta.page.url`.
  - `url.full` and `http.url` span attributes in OTLP trace payloads.
  - Event attributes: `fromUrl`/`toUrl`, and `name` on `faro.performance*` events.
  - `blockedURI`, `documentURI`, `referrer` and `sourceFile` on `securitypolicyviolation` events.
- `UmamiEventData`: type for flat string or number event properties.
- Global `umami` declaration: the tracker object set by Umami's script, absent before it loads or when it is blocked.
- Internal helpers:
  - `spanAttributes` and `stripSpanUrlAttribute`: walk the OTLP resource → scope → span → attributes structure.
  - `stripEventUrls`: redacts the event attributes listed above.
  - `asApiRejectEnvelope`: narrows a thrown value to the RFC 9457 rejection shape (numeric `status` plus an `errors` array).
  - `describeApiRejectError`: builds a name such as `HTTP 401 UNAUTHORIZED GET /account` so Faro groups these errors, which would otherwise all stringify to `[object Object]`.
  - `setUmamiOptOut`: writes the tracker's `localStorage` opt-out key through `writeJson`.

## Relationships
- `scripts/lighthouse/evaluate.ts` is the only graph neighbour. The visible portion of this file doesn't show how the two interact.
- Imports:
  - `config.ts` (`readFaroConfig`, `readUmamiConfig`, `readUmamiRequireConsent`).
  - `browser-storage.ts` (`BROWSER_STORAGE_NAME`).
  - `utils/safe-storage.ts` (`writeJson`).
  - `utils/logger.ts`.
  - `lodash-es` (`mapValues`).
  - The `@grafana/faro-web-sdk` types.
- The module doc names these collaborators:
  - `analytics-consent.ts` (`trackBrowsing`).
  - `http/interceptors.ts` (`onResponseReject`, which produces the rejection envelope).
  - `docs/operate/observability.md` and `docs/operate/umami.md`.

## Notes
- **Consent:** Before consent, Faro isn't loaded at all. `setFaroConsent(true)` boots it. Withdrawal pauses its transport, and a later grant unpauses it. Umami loads after `setUmamiConsent`, or for a visitor who was never asked when the build sets `VITE_UMAMI_REQUIRE_CONSENT=false`. An explicit refusal always silences it.
- **Identity:** Faro's `setUser` and Umami's `identify` are deliberately never called (data minimisation).
- **Page views:** Umami records page views itself, including SPA route changes. Custom events come only from the browser, via `trackBrowsing` and `trackUmamiEvent`, after consent. Business facts are reported by the backend.
- **Redaction:** URL redaction exists mainly to remove one-time email tokens, which travel in the `#token=` fragment, and PII such as a staff `?email=` filter.
- **Security-policy fields:** These are split on `#` or `?` instead of being parsed as URLs, because values like `inline` or `eval` aren't addresses.
- **Opt-out storage:** The opt-out write is a no-op when storage is blocked. This is safe because the script is only injected after consent.
- **Truncated source:** The Faro init and consent methods, the Umami methods and the store's returned API sit in the part of the file not shown here, so they aren't documented above.
