---
source: src/vite-env.d.ts
source_sha256: 332beee72f8e86ac5c78a8bda15dac984d4711748ef44dc99948dfffc30a0bd1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:35:08.921947+00:00
model: claude-code:claude-sonnet-5-5
---

# src/vite-env.d.ts

## Purpose
Ambient type declarations for Vite environment variables. It lists every `import.meta.env.VITE_*` key the app reads, so reading an undeclared key is a compile error instead of an implicit `any`. `.env-example` is the source of truth for what each variable means and what it defaults to. This file only states the types.

## Key elements
- `ViteTypeOptions` with `strictImportMetaEnv: unknown`: turns on Vite's strict mode for `import.meta.env`. Without it, Vite's `ImportMetaEnv` falls back to `Record<string, any>` for undeclared keys.
- `ImportMetaEnv`: extends Vite's own interface through module augmentation and doesn't replace it. Every key is `readonly` and optional (`?: string`). Declared keys by group:
  - **API:** `VITE_API_URL`, `VITE_API_SSE`, `VITE_AXIOS_TIMEOUT`, `VITE_MAX_UPLOAD_BYTES`.
  - **App and locale:** `VITE_APP_NAME`, `VITE_APP_LOGO`, `VITE_APP_EMPTY_VALUE`, `VITE_APP_DEFAULT_LOCALE`, `VITE_APP_FALLBACK_LOCALE`, `VITE_LOCALE_APP`, `VITE_I18N_PSEUDO`.
  - **Logging:** `VITE_APP_LOG_LEVEL`, `VITE_APP_LOG_SCOPES`.
  - **Faro:** `VITE_FARO_APP_NAME`, `VITE_FARO_APP_VERSION`, `VITE_FARO_ENVIRONMENT`, `VITE_FARO_URL`.
  - **Umami:** `VITE_UMAMI_SRC`, `VITE_UMAMI_WEBSITE_ID`, `VITE_UMAMI_REQUIRE_CONSENT`.
  - **Feature and validation flags:** `VITE_CONTRACT_THROW`, `VITE_TOURS_ENABLED`, `VITE_VALIDATE_REQUESTS`, `VITE_VALIDATE_RESPONSES`.

## Relationships
No graph neighbors. The file has no imports or exports. It is a global declaration file, so its types apply project-wide.

## Notes
- All values are typed `string | undefined`, even for numbers and booleans such as timeouts, byte limits and flags. Consumers must parse them and supply fallbacks (for example `?? '10000'`, `|| 'Guebbit'`).
- Vite itself supplies `BASE_URL`, `MODE`, `DEV`, `PROD` and `SSR`, so they aren't redeclared here.
- Adding a new `VITE_*` variable means adding it here too. Under strict mode, an undeclared key won't compile.
