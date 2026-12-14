---
source: src/infrastructure/observability/store.ts
source_sha256: 13ab61f9a02f641232b1764af49134a154fb0558cf4db9016ed61385f6486736
context_sha256: db7a32aaf1f6be7c4256e403080ed2dd6e74841295608cadecd7e337777ee129
generated_at: 2026-12-14T08:12:07.728492+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/observability/store.ts

## Purpose
A Pinia store (`useObservabilityStore`) that wraps two independently, lazily initialized telemetry SDKs behind one API: Grafana Faro (errors, tracing, web-vitals) and Umami (product analytics). The browser only talks to Grafana Alloy's Faro receiver. Using one store avoids init-order problems and lets non-component code (stores, router) call it from inside a function. Both SDKs are consent-gated and neither is told who the visitor is (`setUser` and `identify` are never called).

## Key elements
- `useObservabilityStore`: the Pinia setup store (id `observability`). In the visible portion it holds:
  - `faroReady` and `umamiReady` refs.
  - A non-reactive `pending` queue of Umami events requested before the tracker script has run.
  - A `queueClosed` flag.
  - Module-scoped handles for the Faro instance, an in-flight init promise, and the remembered `faroConsent`.
- `stripSensitiveUrlParts(url)`: returns origin + pathname, dropping the query and fragment. If `new URL` throws, it falls back to splitting on `#` or `?`.
- `stripTokensFromTelemetry(item)`: the Faro `beforeSend` hook. It redacts URLs in every item and never drops one:
  - `meta.page.url`.
  - `url.full` and `http.url` attributes on trace spans.
  - Event attributes: `fromUrl` and `toUrl`, plus `name` on `faro.performance*` events.
  - For `securitypolicyviolation` events: `blockedURI`, `documentURI`, `referrer` and `sourceFile`. These are cut at `#` or `?` with a plain split because they are often keywords or empty.
- `UmamiEventData`: the type for flat string or number event properties. The file also declares a global `umami` tracker with `track(name, data?)`.
- `asApiRejectEnvelope` and `describeApiRejectError`: narrow an RFC 9457-style rejection (numeric `status` plus an `errors` array, as produced by `src/infrastructure/http/interceptors.ts`). They build a one-line name such as `HTTP 401 UNAUTHORIZED GET /account` so Faro can group such errors. The code that calls them is beyond the visible part of the file.
- `setUmamiOptOut(disabled)`: writes or clears the `BROWSER_STORAGE_NAME.umamiDisabled` key in `localStorage`, which the Umami tracker checks before sending.

## Relationships
- `scripts/lighthouse/evaluate.ts` is the listed graph neighbor. The visible portion of this file shows no direct interaction with it.

## Notes
- Faro is not loaded until `setFaroConsent(true)`, which boots it without a session id. Withdrawing consent pauses its transport, and a later grant unpauses it. The rationale is ePrivacy Art. 5(3), with fault finding not counting as "strictly necessary".
- Umami loads only after consent. A build with `VITE_UMAMI_REQUIRE_CONSENT=false` loads it for a visitor who was never asked, and a "no" always silences it.
- Umami records pageviews itself, including SPA route changes. Custom events come only from the browser, through `trackBrowsing` and `trackUmamiEvent`, after consent. Business facts are reported by the backend.
- If storage is blocked, `writeJson` swallows the refusal. This is safe because the Umami script is injected only on consent.
- `faroConsent` is remembered so a consent change during Faro's async load is applied once Faro is ready.
