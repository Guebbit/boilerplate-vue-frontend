---
source: src/app/utils/branding.ts
source_sha256: 6b655265559d09c68f671f250c5957ee965a2c1c47068a7259b7a906f19eff15
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:53:33.550597+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/utils/branding.ts

## Purpose
Resolves the two values a derived project changes to look like its own: the product name and the logo. Both come from deployment configuration (`VITE_APP_NAME`, `VITE_APP_LOGO`) and can be overridden at runtime in a running container, so renaming the app needs no source edits.

## Key elements
- `brandName()`: returns the app name. It uses `runtimeValue('APP_NAME')`, then `import.meta.env.VITE_APP_NAME`, then falls back to `'Guebbit'`. It is the name that follows every page title in the browser tab, and it stands alone on routes that declare no title.
- `brandLogoSource(baseUrl)`: returns the `src` for the app bar logo.
  - `baseUrl` is Vite's `BASE_URL`, which ends in a slash.
  - The configured value comes from `runtimeValue('APP_LOGO')`, then `import.meta.env.VITE_APP_LOGO`.
  - If nothing is configured, it returns `${baseUrl}images/guebbit-logo-colored.png`.
  - If the value has a scheme (`https:`, etc.) or is protocol-relative (`//`), it is returned unchanged.
  - Otherwise it strips leading slashes and prefixes `baseUrl`, so a sub-path deployment still finds files under `public/images/…`.

## Relationships
- Imports `runtimeValue` from `@/infrastructure/runtime-config`, which supplies the runtime overrides that take precedence over build-time env values.
- No other files are linked to it in the dependency graph.

## Notes
- Precedence for both values is runtime config, then Vite build-time env, then the built-in default. Empty strings count as unset because the code uses `||`.
- The default name is `Guebbit` and the default logo path is `${baseUrl}images/guebbit-logo-colored.png`, which corresponds to `public/images/guebbit-logo-colored.png` under the app's base.
- Both functions are exported as arrow functions with no side effects.
