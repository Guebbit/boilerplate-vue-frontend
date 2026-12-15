---
source: tests/unit/infrastructure/blank-build-environment.spec.ts
source_sha256: 44e2a321142a4ac1ff80503ed095cb194da4f2c4cba1b7bcbb7dca59b039f698
context_sha256: 6be23e3bfaa666b6f70ec9bb48c88b61ac392eecdf5754e49fcc87bba25ed34b
generated_at: 2026-12-14T12:16:47.896554+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/blank-build-environment.spec.ts

## Purpose
Regression tests that a `VITE_*` build variable left blank in `.env` (which arrives as `''`, not `undefined`) is treated as unset. Each module reads its variable with `||` rather than `??`, so the default applies. With `??`, the blank string would pass through and produce a `NaN` timeout, a blank locale, or a blank empty-value glyph.

## Key elements
- `loadWith(environment, load)`: calls `vi.resetModules()`, stubs each given variable with `vi.stubEnv`, then runs the supplied dynamic import. Module-scope reads therefore run again under the stubbed environment.
- `afterEach`: deletes `__APP_CONFIG` from `globalThis`.
- `describe('a blank build variable is treated as unset')` has four cases:
  - **HTTP client**: with `VITE_AXIOS_TIMEOUT` and `VITE_API_URL` blank, `src/infrastructure/http/client.ts` gives `instance.defaults.timeout === 10_000` and `baseURL === ''`.
  - **Formatters**: with `VITE_APP_EMPTY_VALUE` blank, `EMPTY_VALUE` from `src/infrastructure/utils/formatters.ts` is `'—'`.
  - **i18n**: with `VITE_APP_DEFAULT_LOCALE` and `VITE_APP_FALLBACK_LOCALE` blank, `@/i18n` has `i18n.global.locale.value` and `fallbackLocale.value` both equal to `'en'`.
  - **Locale overrides**: with `VITE_LOCALE_APP` blank, `localeApp()` from `src/infrastructure/locale-overrides.ts` returns `'demo-fe'`.

## Relationships
- The tests import four modules: the HTTP client, formatters, i18n, and locale-overrides (the first, second and fourth under `src/infrastructure`).
- The file doesn't import `scripts/lighthouse/evaluate.ts` or `tests/cross-cutting/module-map.spec.ts`. Nothing in its content shows how it interacts with them.

## Notes
- Every module is imported dynamically after the stubbing. A static import would read the environment before the stub is applied.
- `vi.resetModules()` runs on each `loadWith` call, so each test gets a fresh module instance.
- The `afterEach` cleanup of `__APP_CONFIG` suggests some module reads that global. The file doesn't say which.
- `vi.stubEnv` is never undone in this file, for example with `vi.unstubAllEnvs()`. Whether stubs persist between tests depends on the Vitest config, which isn't visible here.
