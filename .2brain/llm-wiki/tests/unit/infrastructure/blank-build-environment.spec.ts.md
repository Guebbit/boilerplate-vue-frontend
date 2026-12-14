---
source: tests/unit/infrastructure/blank-build-environment.spec.ts
generated_at: 2026-12-14T09:01:49.854314+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/blank-build-environment.spec.ts

## Purpose
Unit tests verifying that a `VITE_*` variable left blank in `.env` (which arrives as `''`, not `undefined`) is treated as "not set". Each module under test reads its variable with `||` rather than `??`, so the default applies. The tests guard against a `NaN` request timeout, a blank locale, and a blank empty-value glyph.

## Key elements
- `loadWith(environment, load)` — helper that calls `vi.resetModules()`, stubs each given variable with `vi.stubEnv`, then runs the supplied dynamic import. Module-scope env reads therefore run again on every test.
- `afterEach` hook — deletes `globalThis.__APP_CONFIG` so state does not leak between tests.
- Test suite `a blank build variable is treated as unset`, with four cases:
  - **HTTP client** (`src/infrastructure/http/client.ts`, imported as `@/infrastructure/http/client.ts`): blank `VITE_AXIOS_TIMEOUT` and `VITE_API_URL` give `instance.defaults.timeout === 10_000` and `baseURL === ''`.
  - **Formatters** (`src/infrastructure/utils/formatters.ts`, imported as `@/infrastructure/utils/formatters.ts`): blank `VITE_APP_EMPTY_VALUE` leaves `EMPTY_VALUE` as `'—'`.
  - **i18n** (`@/i18n`): blank `VITE_APP_DEFAULT_LOCALE` and `VITE_APP_FALLBACK_LOCALE` leave the global locale and fallback locale as `'en'`.
  - **Locale overrides** (`src/infrastructure/locale-overrides.ts`, imported as `@/infrastructure/locale-overrides.ts`): blank `VITE_LOCALE_APP` makes `localeApp()` return `'demo-fe'`.

## Relationships
- Imports the four source modules above, loading each fresh via dynamic import.
- The file content shows no direct use of `scripts/lighthouse/evaluate.ts` or `tests/cross-cutting/module-map.spec.ts`. Any link to them is through the dependency graph only and is not visible here.

## Notes
- Dynamic imports plus `vi.resetModules()` are required because the variables are read at module scope. A static import would run the reads once, before any stubbing.
- `vi.stubEnv` is not explicitly reset in this file. Only `__APP_CONFIG` is cleaned up in `afterEach`.
