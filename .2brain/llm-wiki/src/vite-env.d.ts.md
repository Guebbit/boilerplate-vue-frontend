---
source: src/vite-env.d.ts
source_sha256: 332beee72f8e86ac5c78a8bda15dac984d4711748ef44dc99948dfffc30a0bd1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:37:28.814748+00:00
model: claude-code:claude-sonnet-5-5
---

# src/vite-env.d.ts

## Purpose
Ambient TypeScript declarations that type every `import.meta.env.VITE_*` variable the app reads. It turns on strict mode for Vite's env typing, so reading an undeclared `VITE_*` key is a compile error instead of an implicit `any`.

## Key elements
- **`ViteTypeOptions`**: declares `strictImportMetaEnv: unknown`. This switches off Vite's `Record<string, any>` fallback for undeclared keys.
- **`ImportMetaEnv`**: extends Vite's own interface (the module-augmentation pattern) rather than replacing it. Vite still supplies `BASE_URL`, `MODE`, `DEV`, `PROD` and `SSR`. Every declared key is `readonly` and optional `string`. The keys fall into these groups:
  - API: `VITE_API_URL`, `VITE_API_SSE`, `VITE_AXIOS_TIMEOUT`, `VITE_MAX_UPLOAD_BYTES`
  - App and locale: `VITE_APP_NAME`, `VITE_APP_LOGO`, `VITE_APP_EMPTY_VALUE`, `VITE_APP_DEFAULT_LOCALE`, `VITE_APP_FALLBACK_LOCALE`, `VITE_LOCALE_APP`, `VITE_I18N_PSEUDO`
  - Logging: `VITE_APP_LOG_LEVEL`, `VITE_APP_LOG_SCOPES`
  - Faro: `VITE_FARO_URL`, `VITE_FARO_APP_NAME`, `VITE_FARO_APP_VERSION`, `VITE_FARO_ENVIRONMENT`
  - Umami: `VITE_UMAMI_SRC`, `VITE_UMAMI_WEBSITE_ID`, `VITE_UMAMI_REQUIRE_CONSENT`
  - Feature and validation flags: `VITE_TOURS_ENABLED`, `VITE_CONTRACT_THROW`, `VITE_VALIDATE_REQUESTS`, `VITE_VALIDATE_RESPONSES`

## Relationships
No graph neighbors. This is a global declaration file with no imports and no dependency-graph connections. The file's comments name `.env-example` as the source of truth for what each variable means and its defaults. This file only states the type.

## Notes
- Every key is optional because an unset `.env` entry is `undefined` at runtime. Per the file's comments, existing reads chain a fallback such as `?? '10000'` or `|| 'Guebbit'`.
- All values are typed `string`, because Vite only supplies strings. Numeric and boolean settings (timeouts, byte limits, flags) must be parsed by the consumer.
- To add a new `VITE_*` variable, declare it here. Otherwise strict mode rejects the read.
