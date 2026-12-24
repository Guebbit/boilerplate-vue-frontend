---
source: src/vite-env.d.ts
source_sha256: b7e21e03c6c08a1a98a00a13a81e016d3781888b1d1e793b3d6d97837104292a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:22:00.541161+00:00
model: claude-code:claude-sonnet-5-5
---

# src/vite-env.d.ts

## Purpose
Ambient TypeScript declarations that give every `import.meta.env.VITE_*` variable the app reads a type. It also turns on Vite's strict env typing, so reading an undeclared `VITE_*` key is a compile error instead of an implicit `any`.

## Key elements
- **`ViteTypeOptions`**: sets `strictImportMetaEnv: unknown`. This switches off Vite's fallback of `Record<string, any>` for undeclared keys.
- **`ImportMetaEnv`**: extends Vite's built-in interface, using the module-augmentation pattern, and does not replace it. Every key is `readonly` and optional (`?: string`).
- **Declared keys**, grouped by area:
  - API and app: `VITE_API_SSE`, `VITE_API_URL`, `VITE_APP_NAME`, `VITE_APP_LOGO`, `VITE_APP_EMPTY_VALUE`, `VITE_AXIOS_TIMEOUT`, `VITE_MAX_UPLOAD_BYTES`
  - Locale and i18n: `VITE_APP_DEFAULT_LOCALE`, `VITE_APP_FALLBACK_LOCALE`, `VITE_LOCALE_APP`, `VITE_I18N_PSEUDO`
  - Logging: `VITE_APP_LOG_LEVEL`, `VITE_APP_LOG_SCOPES`
  - Faro: `VITE_FARO_APP_NAME`, `VITE_FARO_APP_VERSION`, `VITE_FARO_ENVIRONMENT`, `VITE_FARO_URL`
  - Umami: `VITE_UMAMI_SRC`, `VITE_UMAMI_WEBSITE_ID`, `VITE_UMAMI_REQUIRE_CONSENT`
  - Flags: `VITE_CONTRACT_THROW`, `VITE_E2E`, `VITE_TOURS_ENABLED`, `VITE_VALIDATE_REQUESTS`, `VITE_VALIDATE_RESPONSES`

## Relationships
The graph shows no dependency neighbors. The file has no imports or exports. TypeScript picks it up globally as ambient declarations.

The file's comments name `.env-example` as the source of truth for what each variable means and its default. This file only states the types.

## Notes
- **Adding a variable:** add the key here as well as to `.env-example`. Otherwise reading it fails to compile under strict mode.
- **Values are strings:** Vite only supplies strings, and an unset entry is `undefined` at runtime. Booleans and numbers must be parsed by the caller. According to the file's comments, reads already chain fallbacks such as `?? '10000'` or `|| 'Guebbit'`.
- **Vite built-ins:** `BASE_URL`, `MODE`, `DEV`, `PROD` and `SSR` still come from Vite's own interface, so they are not redeclared here.
