---
source: tests/unit/infrastructure/observability/config.spec.ts
source_sha256: 2d2d363284d1dad44e9d6aa8705f52d4311c47c068b4bbd697614dc5696feb2c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:22:25.522406+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/observability/config.spec.ts

## Purpose
Unit tests for `src/infrastructure/observability/config.ts`: the Faro and Umami environment readers and the `originToRegExp` escaper. The readers are pure, so each test controls the environment with stubbed `VITE_*` variables to reach the fallbacks and opt-out branches. The `ignoreUrls` assertions matter most, because a telemetry transport that instruments itself produces traces about nothing.

## Key elements
- **`TELEMETRY_VARIABLES`**: the `VITE_FARO_*`, `VITE_API_URL`, `VITE_UMAMI_SRC`, `VITE_UMAMI_WEBSITE_ID` and `VITE_UMAMI_REQUIRE_CONSENT` variables. `beforeEach` blanks them with `vi.stubEnv(..., '')`, so no test inherits another's values or the checkout's real `.env`.
- **`afterEach`**: deletes `globalThis.__APP_CONFIG`, the runtime config object that some tests set.
- **`originToRegExp` tests**:
  - The pattern is anchored at the start of the URL.
  - Regex metacharacters, including `.`, are escaped. An `it.each` covers `+ * ? ( ) [ ] { } ^ $ |` as literals.
- **`readUmamiConfig` tests**:
  - It returns `undefined` when the website id is missing or blank, or when only one of website id and src is set.
  - It trims both values.
  - A runtime `UMAMI_WEBSITE_ID` beats the build-time one.
- **`readUmamiRequireConsent` tests**:
  - It defaults to `true`.
  - It is `false` only for the exact string `"false"`. `"0"` gives `true`.
  - A runtime `UMAMI_REQUIRE_CONSENT` beats the build-time value.
- **`readFaroConfig` tests**:
  - It returns `undefined` without a collector URL, including a blank one.
  - Defaults are `appName: 'frontend'`, `appVersion: __APP_VERSION__`, `environment: import.meta.env.MODE`, `propagateTo: []`, and `ignoreUrls` containing only the collector URL.
  - Explicit values override the defaults. `VITE_API_URL` becomes `propagateTo: [originToRegExp(...)]`.
  - Runtime `FARO_*` values beat the build-time ones.
  - `ignoreUrls` contains the collector URL as an exact string.
  - When Umami is enabled, `ignoreUrls` also gets a `RegExp` for the whole Umami origin. A test checks that it matches `/api/send`.
  - Nothing is added for Umami when analytics is off or the src has no recognisable origin (`not-a-url`).

## Relationships
- It imports `originToRegExp`, `readFaroConfig`, `readUmamiConfig` and `readUmamiRequireConsent` from `@/infrastructure/observability/config`, the module under test.
- It has no other graph neighbors.

## Notes
- The collector URL is compared by exact string equality. Umami's beacon goes to `/api/send` under its origin, never to the script URL, so excluding the script URL would miss every real request. That is why Umami is excluded by origin regex.
- The origin is matched instead of parsed with `new URL()`, so a malformed `VITE_UMAMI_SRC` cannot break Faro's configuration.
- `__APP_VERSION__` is the package's own version, declared in `src/globals.d.ts`.
- A comment on the `https://api.example.com` literal says CodeQL may flag it (`js/incomplete-hostname-regexp`). The comment calls that a false positive, because the value is escaped before the RegExp is built. It adds that the alert has to be dismissed in the repository's code-scanning tab, since GitHub ignores inline suppression comments.
