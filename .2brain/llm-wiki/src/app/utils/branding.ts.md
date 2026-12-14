---
source: src/app/utils/branding.ts
source_sha256: 6b655265559d09c68f671f250c5957ee965a2c1c47068a7259b7a906f19eff15
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:05:39.502803+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/utils/branding.ts

## Purpose
Centralizes the two values a derived project changes to look like its own: the product name and the logo. Both come from deployment configuration (`VITE_APP_NAME`, `VITE_APP_LOGO`) and can be overridden in a running container, so rebranding requires no source changes.

## Key elements
- `brandName(): string` — Returns the app name used after every page title in the browser tab, and alone on routes that declare no title. Resolution order: `runtimeValue('APP_NAME')`, then `import.meta.env.VITE_APP_NAME`, then the fallback `Guebbit`.
- `brandLogoSource(baseUrl: string): string` — Returns the `src` for the app bar logo. `baseUrl` is Vite's `BASE_URL` (ends in a slash).
  - Configured value comes from `runtimeValue('APP_LOGO')`, then `import.meta.env.VITE_APP_LOGO`.
  - If nothing is configured, it returns `${baseUrl}images/guebbit-logo-colored.png`.
  - If the value has a scheme (e.g. `https:`) or is protocol-relative (`//…`), it is returned unchanged.
  - Otherwise leading slashes are stripped and the value is prefixed with `baseUrl`.

## Relationships
Imports `runtimeValue` from `@/infrastructure/runtime-config` to read the container-overridable values. It has no other graph neighbors.

## Notes
- Runtime config takes precedence over build-time Vite env vars, which is what lets a deployed container be rebranded without a rebuild.
- Prefixing relative logo paths with `baseUrl` keeps sub-path deployments working. Relative paths are expected to point under `public/images/…`.
- Both fallbacks are hardcoded to the Guebbit defaults.
