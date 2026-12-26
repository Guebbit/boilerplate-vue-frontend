---
source: tests/unit/app/branding.spec.ts
source_sha256: ad8a7c3e44be2ec8ac175445518efbe6cef112b0bc069aa07d25a0d2f282a11c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:49:34.471991+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/branding.spec.ts

## Purpose
Vitest unit tests for `src/app/utils/branding.ts`, which exposes the two values a derived project changes to look like its own: the brand name and the brand logo. Each value is read from a deployment setting, with a build-time fallback.

## Key elements
- **`describe('brandName')`**: tests `brandName()`.
  - With nothing configured, it returns `Guebbit`.
  - A runtime `__APP_CONFIG.APP_NAME` global, stubbed with `vi.stubGlobal`, takes precedence over the build-time `VITE_APP_NAME` env value.
  - With only `VITE_APP_NAME` set, it returns that value.
- **`describe('brandLogoSource')`**: tests `brandLogoSource(base)`.
  - With no logo configured, it returns the bundled `guebbit-logo-colored.png` under the `images` folder of the given base.
  - A configured logo path, set through `VITE_APP_LOGO`, is resolved against the base, regardless of leading slashes.
  - A complete URL is returned unchanged. A parameterised `it.each` case, set through `__APP_CONFIG.APP_LOGO`, covers `https://…`, protocol-relative `//…` and `data:` URLs.

## Relationships
This file has no graph neighbors. It imports `brandName` and `brandLogoSource` from the module under test, `src/app/utils/branding.ts`.

## Notes
- The tests stub env vars and globals with `vi.stubEnv` and `vi.stubGlobal` but never restore them in this file. The "defaults" tests rely on running before the stubbing tests, or on Vitest config such as `unstubEnvs` and `unstubGlobals` to reset state. Check that config before reordering or adding tests.
- The runtime global is `__APP_CONFIG`, with keys `APP_NAME` and `APP_LOGO`. The build-time equivalents are `VITE_APP_NAME` and `VITE_APP_LOGO`.
