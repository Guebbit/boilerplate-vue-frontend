---
source: src/infrastructure/observability/store.ts
source_sha256: 13ab61f9a02f641232b1764af49134a154fb0558cf4db9016ed61385f6486736
context_sha256: 1cb0fc0af95caa5050337f0457db9bdb3d2f2bb27fd4f8ced06db22f17f43384
generated_at: 2026-12-24T23:19:07.400964+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/observability/store.ts

## Purpose
A Pinia store, `useObservabilityStore`, that puts two independent, lazily initialized telemetry SDKs behind one API. Grafana Faro handles errors, tracing and web-vitals. Umami handles product analytics. The browser only talks to Grafana Alloy's Faro receiver, and Alloy fans out to Loki, Tempo and Prometheus. A single store means there is no init-order problem, and it can be called from components and from non-setup contexts such as stores and the router, as long as the call is inside a function.

Both SDKs are consent-gated:
- Faro is not loaded at all until `setFaroConsent(true)`. Withdrawing consent pauses its transport, and a later grant unpauses it.
- Umami loads after `setUmamiConsent`. A build with `VITE_UMAMI_REQUIRE_CONSENT=false` also loads it for a visitor who was never asked. A visitor who said no always silences it.

Neither SDK is told who the visitor is: Faro's `setUser` and Umami's `identify` are never called.

## Key elements
- **`useObservabilityStore`**: the Pinia setup store (id `observability`). The visible part holds:
  - `faroReady` and `umamiReady` refs.
  - A non-reactive `pending` queue of Umami custom events requested after the tracker was injected but before its script ran, plus a `queueClosed` flag.
  - Module-scoped `faro`, `faroInitPromise` (so concurrent init calls share one boot) and `faroConsent`. `faroConsent` is remembered so a consent change during loading is applied as soon as Faro exists.
- **`UmamiEventData`**: type for the properties of one Umami custom event, a flat record of string or number values.
- **`umami` global**: a `declare global` variable for the tracker, which is absent before its script runs or when it is blocked.
- **`stripSensitiveUrlParts(url)`**: returns `origin + pathname`, dropping query and fragment. For input `new URL` can't parse, it falls back to splitting at the first `?` or `#`.
- **`stripTokensFromTelemetry(item)`**: Faro `beforeSend` hook. It redacts URLs in place and never drops an item. It covers:
  - `meta.page.url`.
  - `url.full` and `http.url` attributes on trace spans, found by walking the OTLP `resourceSpans → scopeSpans → spans → attributes` structure.
  - Event attributes: `fromUrl` and `toUrl`, plus `name` on `faro.performance*` events.
  - On `securitypolicyviolation` events, `blockedURI`, `documentURI`, `referrer` and `sourceFile`, which are split at `?` and `#` without `new URL` because they are often keywords like `inline` or `eval`, or empty.
- **API-rejection helpers**: `asApiRejectEnvelope` narrows a thrown value to the RFC 9457 shape (`status` number plus `errors` array) that `src/infrastructure/http/interceptors.ts` rejects with. `describeApiRejectError` names it like `HTTP 401 UNAUTHORIZED GET /account`, so Faro groups failures of the same kind instead of showing `Error: [object Object]`. The doc comments name `captureException` as the place these envelopes end up, but its definition is not in the visible portion.
- **`setUmamiOptOut(disabled)`**: writes or clears the `localStorage` key Umami checks before every send (`BROWSER_STORAGE_NAME.umamiDisabled`) via `writeJson`.

## Relationships
- `docs/operate/observability.md` is the doc the header points to for the consent and legal rationale (ePrivacy Art. 5(3), EDPB 2/2023, WP29 04/2012).
- `docs/reference/src-infrastructure.md` is a reference doc for this infrastructure layer.
- `scripts/lighthouse/evaluate.ts`: no interaction is visible in the shown portion.
- The store imports configuration readers (`readFaroConfig`, `readUmamiConfig`, `readUmamiRequireConsent`), the browser-storage name constants, `writeJson`, and `logger` from other infrastructure modules, plus `mapValues` from `lodash-es`. `@grafana/faro-web-sdk` is imported for types only.
- The header says custom Umami events come from `trackBrowsing` and `trackUmamiEvent`. Backend handlers report every business fact.

## Notes
- Umami records pageviews itself, including SPA route changes. The app only adds custom events, and only after consent.
- Before consent, Faro is not loaded and nothing reports. When consent is granted, Faro runs without a session id.
- `writeJson` swallows storage failures. That is safe because the Umami script is only injected after consent, so a visitor with blocked storage who never consented never loads it.
- `stripSensitiveUrlParts` exists mainly because email-flow one-time tokens (verification, password reset, account deletion, email change) travel in a `#token=` fragment. It also catches PII-bearing query strings such as a staff `?email=` filter.
- `new URL` is resolved against `location.origin`, so relative URLs come back as absolute ones.
