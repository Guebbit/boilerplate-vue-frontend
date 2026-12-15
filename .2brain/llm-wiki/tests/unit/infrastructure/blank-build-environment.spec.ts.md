---
source: tests/unit/infrastructure/blank-build-environment.spec.ts
source_sha256: 44e2a321142a4ac1ff80503ed095cb194da4f2c4cba1b7bcbb7dca59b039f698
context_sha256: 6be23e3bfaa666b6f70ec9bb48c88b61ac392eecdf5754e49fcc87bba25ed34b
generated_at: 2026-12-15T05:31:09.363479+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/blank-build-environment.spec.ts

## Purpose
Unit tests confirming that a `VITE_*` build variable left blank in `.env` (which arrives as `''`, not `undefined`) is treated as "not set". The modules under test chain defaults using `||` rather than `??`. Using `??` would let the empty string through and produce a `NaN` timeout, a blank locale, or a blank empty-value glyph.

## Key elements
- `loadWith(environment, load)`: test helper. It calls `vi.resetModules()` and stubs each variable with `vi.stubEnv`. It then runs the supplied dynamic import, so the target module's module-scope reads run again with the stubbed values.
- `afterEach` hook: deletes `__APP_CONFIG` from `globalThis`.
- Test suite `a blank build variable is treated as unset`, with four cases:
  - **HTTP client** (`src/infrastructure/http/client.ts`): with `VITE_AXIOS_TIMEOUT` and `VITE_API_URL` blank, `instance.defaults.timeout` is `10_000` and `baseURL` is `''`.
  - **Formatters** (`src/infrastructure/utils/formatters.ts`): with `VITE_APP_EMPTY_VALUE` blank, `EMPTY_VALUE` is `'—'`.
  - **i18n** (`@/i18n`): with `VITE_APP_DEFAULT_LOCALE` and `VITE_APP_FALLBACK_LOCALE` blank, `i18n.global.locale.value` and `fallbackLocale.value` are both `'en'`.
  - **Locale overrides** (`src/infrastructure/locale-overrides.ts`): with `VITE_LOCALE_APP` blank, `localeApp()` returns `'demo-fe'`.

## Relationships
The file imports the four modules above (via the `@/` alias) and checks their defaults. The listed graph neighbors, `scripts/lighthouse/evaluate.ts` and `tests/cross-cutting/module-map.spec.ts`, are not referenced in this file's content, so no direct interaction is visible.

## Notes
- Each module is imported dynamically after `vi.resetModules()`. This is needed because the reads happen at module scope and a static import would evaluate them only once.
- The `afterEach` cleanup of `__APP_CONFIG` suggests that one of the imported modules reads or sets that global. The file doesn't say which.
- `vi.stubEnv` is never undone in this file, for example with `vi.unstubAllEnvs`. Whether stubs persist between tests depends on the Vitest configuration, such as `unstubEnvs`.
