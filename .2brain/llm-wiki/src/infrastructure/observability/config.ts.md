---
source: src/infrastructure/observability/config.ts
source_sha256: 7264ee1ee70d846da4ec72e81fcdcd3d06e9c5af5f3f0b496705866e576273cd
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:11:51.668802+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/observability/config.ts

## Purpose
Pure env-var readers for the two telemetry back-ends, Grafana Faro and Umami analytics. Each reader returns `undefined` when its required variable is unset. That is the single opt-in switch the consumer checks, so a build with neither back-end configured ships the code but calls nothing.

## Key elements
- **`FaroConfig`**: shape passed to `initializeFaro()`. Fields: `url`, `appName`, `appVersion`, `environment`, `propagateTo` (RegExp[]), `ignoreUrls` ((string | RegExp)[]).
- **`UmamiConfig`**: `{ src, websiteId }`, used to inject the tracker script.
- **`originToRegExp(origin)`**: escapes regex metacharacters and returns a RegExp anchored at the start of the URL (`^<origin>`).
- **`readUmamiConfig()`**: returns `UmamiConfig`, or `undefined` unless both the website id and the script `src` are set (non-blank).
- **`readUmamiRequireConsent()`**: returns `false` only when the value is exactly `false` (case-insensitive, trimmed). Unset or any other value returns `true`.
- **`readFaroConfig()`**: returns `FaroConfig`, or `undefined` when the Faro URL is unset or blank. Otherwise it fills defaults for the other fields (see Notes).
- Private helpers:
  - `umamiOriginPattern()` returns a one-element array with the Umami origin pattern, or `[]`.
  - `propagationTargets(apiUrl)` returns one origin pattern, or `[]` for a same-origin API.

## Relationships
- This file has no neighbors in the dependency graph provided.
- It does import `readApiUrl` and `runtimeValue` from `@/infrastructure/runtime-config`. `runtimeValue('X')` is checked first, with the build-time `VITE_X` variable as fallback. `readApiUrl()` supplies the API URL for `propagateTo`.

## Notes
- **Defaults in `readFaroConfig()`**:
  - `appName` defaults to `'frontend'`.
  - `appVersion` defaults to `__APP_VERSION__`, a build-time global.
  - `environment` defaults to the build mode.
  - These use `||`, so empty runtime values fall through to the next source.
  - The `url` and Umami values use `??` on the runtime value instead.
- **`ignoreUrls`**:
  - `ignoreUrls` is `[url, ...umamiOriginPattern()]`, so Faro does not trace its own collector POSTs or Umami's `/api/send` beacon.
  - String entries are matched by exact equality, not as a prefix. The collector URL is exact, and Umami needs a pattern because its beacon never goes to the script URL.
- **Umami origin**: it is extracted with a regex (`^https?://[^/]+`) rather than `new URL()`, so a malformed `VITE_UMAMI_SRC` cannot make Faro throw.
- **`propagateTo`**: it is empty for a same-origin API, which OpenTelemetry already propagates to by default. For a cross-origin API, the API links its span to the browser's rather than joining the trace.
- **Consent**: Umami consent is on by default. It mirrors the backend's `NODE_ANALYTICS_REQUIRE_CONSENT`.
