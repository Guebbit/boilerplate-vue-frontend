---
source: src/infrastructure/observability/config.ts
source_sha256: 7264ee1ee70d846da4ec72e81fcdcd3d06e9c5af5f3f0b496705866e576273cd
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:59:50.232497+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/observability/config.ts

## Purpose
Pure environment-variable readers for the two telemetry back-ends, Grafana Faro and Umami. Each reader returns `undefined` when its required variable is unset, which serves as the single opt-in switch. A build with neither back-end configured ships the code but makes no telemetry calls.

## Key elements
- **`FaroConfig`**: the config shape passed to `initializeFaro()`. Fields are `url`, `appName`, `appVersion`, `environment`, `propagateTo: RegExp[]` and `ignoreUrls: (string | RegExp)[]`.
- **`UmamiConfig`**: `{ src, websiteId }`, used to inject the tracker script.
- **`originToRegExp(origin)`**: escapes regex metacharacters and returns a RegExp anchored at the start of the URL (`^<origin>`).
- **`readUmamiConfig()`**: returns `UmamiConfig`, or `undefined` unless both `UMAMI_WEBSITE_ID` and `UMAMI_SRC` are set and non-blank.
- **`readUmamiRequireConsent()`**: returns `false` only when the value is exactly `false` (case-insensitive, trimmed). Any other value, or unset, returns `true`. Mirrors the backend's `NODE_ANALYTICS_REQUIRE_CONSENT`.
- **`readFaroConfig()`**: returns `FaroConfig`, or `undefined` when `FARO_URL` is unset or blank. Defaults:
  - `appName` falls back to `'frontend'`.
  - `appVersion` falls back to `__APP_VERSION__`.
  - `environment` falls back to `import.meta.env.MODE`.
- Private helpers:
  - `umamiOriginPattern()` returns the Umami origin as a one-element RegExp array, or `[]`.
  - `propagationTargets(apiUrl)` returns one origin pattern, or `[]` for a same-origin API.

## Relationships
- Imports `readApiUrl` and `runtimeValue` from `@/infrastructure/runtime-config`. `runtimeValue(name)` is checked first, with the build-time `VITE_*` value as the fallback. `readApiUrl()` supplies the API URL that `propagateTo` is built from.
- No graph neighbors are listed for this file.

## Notes
- Faro's `ignoreUrls` contains the collector URL as an exact-match string and the Umami origin as a RegExp. Faro compares string entries by exact equality, not as prefixes. Umami needs a pattern because its beacon goes to `/api/send` under the configured origin, not to the script URL. Excluding both stops telemetry traffic from being traced.
- `propagateTo` is empty for a same-origin API, because OpenTelemetry already propagates `traceparent` to the page's own origin by default. The API links its span to the browser's rather than joining the trace.
- `umamiOriginPattern()` extracts the origin with a regex (`/^https?:\/\/[^/]+/`) instead of `new URL()`. A half-filled `VITE_UMAMI_SRC` therefore can't throw and take Faro down.
- Runtime values are checked with `??` for the Umami variables and the Faro URL, but with `||` for the optional Faro fields. An empty runtime value therefore falls through to the build-time value only for the optional Faro fields.
- Umami consent is on by default. Only an explicit `false` disables it.
