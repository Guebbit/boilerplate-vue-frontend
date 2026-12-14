---
source: tests/unit/infrastructure/observability/config.spec.ts
source_sha256: 2d2d363284d1dad44e9d6aa8705f52d4311c47c068b4bbd697614dc5696feb2c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:07:07.405109+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/observability/config.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/observability/config.ts`: the Umami and Faro environment readers and the origin-escaping helper. The readers are pure, so each test stubs `VITE_*` variables (and optionally a runtime `__APP_CONFIG` global) to reach fallbacks and opt-out branches. The `ignoreUrls` assertions are the focus: telemetry transports must not instrument their own requests.

## Key elements
- **`TELEMETRY_VARIABLES` and `beforeEach`/`afterEach`**: every relevant `VITE_*` variable is blanked with `vi.stubEnv(..., '')` before each test, so tests don't inherit each other's state or the checkout's real `.env`. `afterEach` deletes `globalThis.__APP_CONFIG`.
- **`originToRegExp` tests**:
  - The pattern is anchored at the start of the URL.
  - Regex metacharacters are escaped. This is checked with `api.example.com` vs. `apiXexample.com`, and with an `it.each` over `+ * ? ( ) [ ] { } ^ $ |`.
- **`readUmamiConfig` tests**:
  - Returns `undefined` when the website id is missing or blank, or when the id or the src is set without the other.
  - Trims both values.
  - A runtime `__APP_CONFIG.UMAMI_WEBSITE_ID` overrides the build-time value.
- **`readUmamiRequireConsent` tests**:
  - Defaults to `true`.
  - Is `false` only for the exact string `"false"`; `"0"` stays `true`.
  - A runtime `UMAMI_REQUIRE_CONSENT` wins over the build-time value.
- **`readFaroConfig` tests**:
  - Returns `undefined` when the collector URL is missing or blank.
  - Defaults: `appName` is `'frontend'`, `appVersion` is `__APP_VERSION__`, `environment` is `import.meta.env.MODE`, `propagateTo` is `[]`.
  - Explicit values override the defaults. `VITE_API_URL` becomes `propagateTo: [originToRegExp(...)]`.
  - Runtime `FARO_URL` and `FARO_APP_NAME` override their `VITE_*` counterparts.
  - `ignoreUrls` always contains the collector URL as an exact string.
  - When Umami is configured, `ignoreUrls` also gets a `RegExp` for the whole Umami origin, so `/api/send` is excluded.
  - When Umami is off, or its src has no recognisable origin (`not-a-url`), `ignoreUrls` contains only the collector URL.

## Relationships
Tests `originToRegExp`, `readFaroConfig`, `readUmamiConfig` and `readUmamiRequireConsent` from `@/infrastructure/observability/config`. It has no other dependency-graph neighbors.

## Notes
- The Umami origin is matched rather than parsed, because `new URL()` throws on malformed input and a half-filled `VITE_UMAMI_SRC` must not break Faro's configuration.
- Faro compares the collector URL by exact equality, which is why it is a string, while the Umami exclusion is a `RegExp` prefix match.
- The `appVersion` default uses the build-time `__APP_VERSION__` global, which the test file's comment says is declared in `src/globals.d.ts`.
- A comment in the escaping test says CodeQL may flag the `https://api.example.com` literal (`js/incomplete-hostname-regexp`) as a false positive. Inline suppressions are ignored by GitHub, so such an alert is dismissed in the repository's code-scanning tab.
