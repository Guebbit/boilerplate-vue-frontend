---
source: tests/unit/app/branding.spec.ts
generated_at: 2026-12-15T05:28:12.216559+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/branding.spec.ts

## Purpose
Vitest unit tests for `src/app/utils/branding.ts`, which holds the two values a derived project changes to give the app its own identity: the brand name and the brand logo. Each value reads a deployment setting and falls back to a build-time or bundled default. The logo path is resolved against the app's base path, so a sub-path deployment still finds it.

## Key elements
- **`describe('brandName')`**
  - Returns `Guebbit` when no deployment names itself.
  - Prefers the runtime value (`__APP_CONFIG.APP_NAME`, a global) over the build-time value (`VITE_APP_NAME`).
  - Falls back to `VITE_APP_NAME` when no runtime config is set.
- **`describe('brandLogoSource')`**
  - With no configured logo, returns the base followed by the bundled logo path. Base `/app/` gives a result ending in `images/guebbit-logo-colored.png`.
  - A path set in `VITE_APP_LOGO` is resolved against the base, whatever leading slashes it carries. A configured path with a leading slash is appended under the base, so base `/app/` yields a result starting with `/app/`.
  - A complete URL set in `__APP_CONFIG.APP_LOGO` is returned unchanged. The `it.each` cases are `https://…`, protocol-relative `//…` and `data:` URLs.

## Relationships
- Tests the `brandName` and `brandLogoSource` exports of the branding utility module (`src/app/utils/branding.ts`), imported through the `@/` alias.
- It has no graph neighbors.

## Notes
- Tests set up configuration with `vi.stubEnv` for build-time `VITE_*` values and `vi.stubGlobal('__APP_CONFIG', …)` for runtime values.
- The file never unstubs these values itself. The first `brandName` test relies on clean state, and the later tests set stubs that would otherwise leak. Isolation therefore depends on the Vitest config (for example `unstubEnvs` and `unstubGlobals`) or on a setup file. Neither is visible here.
- `brandLogoSource` takes the base as an argument, so the tests pass `'/app/'` directly instead of stubbing the base.
