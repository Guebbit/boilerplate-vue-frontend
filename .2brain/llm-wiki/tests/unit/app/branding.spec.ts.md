---
source: tests/unit/app/branding.spec.ts
generated_at: 2026-12-19T06:33:01.203044+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/branding.spec.ts

## Purpose
Vitest unit tests for `src/app/utils/branding.ts`, the two values a derived project changes to look like its own: the brand name and the brand logo. They check that each reads a deployment value with a build-time fallback, and that the logo path resolves against the app's base so a sub-path deployment still finds it.

## Key elements
- **`brandName` suite**
  - Defaults to `Guebbit` when no deployment names itself.
  - Prefers the runtime value (`__APP_CONFIG.APP_NAME`, stubbed with `vi.stubGlobal`) over the build-time `VITE_APP_NAME` (stubbed with `vi.stubEnv`).
  - Falls back to `VITE_APP_NAME` when no runtime config exists.
- **`brandLogoSource` suite** (takes the base as an argument, e.g. `'/app/'`)
  - With no configuration, returns the bundled logo path (`guebbit-logo-colored.png` under `images/`) joined to the base.
  - Resolves a configured `VITE_APP_LOGO` (a path with a leading slash) against the base, so the result sits under the base.
  - A complete URL in `__APP_CONFIG.APP_LOGO` is returned unchanged. An `it.each` case covers `https://…`, protocol-relative `//…`, and `data:` URLs.

## Relationships
Imports `brandName` and `brandLogoSource` from `src/app/utils/branding.ts`, the module under test. It is not linked to any other file in the dependency graph.

## Notes
- Tests rely on `vi.stubEnv` and `vi.stubGlobal` and don't restore them in this file. The "default" test assumes a clean environment, so unstubbing is presumably handled in Vitest config (`unstubEnvs`/`unstubGlobals`). This isn't visible here.
- The test titles say the logo path is resolved "whatever leading slashes it carries", but only a single leading-slash case is exercised.
