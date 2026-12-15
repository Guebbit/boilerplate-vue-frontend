---
source: tests/unit/app/branding.spec.ts
generated_at: 2026-12-14T12:07:48.485633+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/branding.spec.ts

## Purpose
Vitest unit tests for `src/app/utils/branding.ts`, which exposes the two values a derived project changes to look like its own: the brand name and the brand logo. Each value reads a deployment setting with a build-time fallback. The logo path is resolved against the app's base, so a sub-path deployment still finds it.

## Key elements
- **`describe('brandName')`**
  - Defaults to `Guebbit` when no deployment names itself.
  - Prefers the runtime value (`__APP_CONFIG.APP_NAME`, stubbed with `vi.stubGlobal`) over the build-time `VITE_APP_NAME` (stubbed with `vi.stubEnv`).
  - Falls back to `VITE_APP_NAME` when no runtime config exists.
- **`describe('brandLogoSource')`**, called with a base such as `'/app/'`:
  - With no logo configured, returns the bundled logo under the base (the `images/guebbit-logo-colored.png` file).
  - Resolves a configured `VITE_APP_LOGO` (an `images/…` path with a leading slash) against the base. The test title says this holds whatever leading slashes the path carries.
  - Returns a complete URL unchanged, using `it.each` over `https://…`, protocol-relative `//…`, and `data:` URLs. These are supplied through `__APP_CONFIG.APP_LOGO`.

## Relationships
It has no graph neighbors. It imports only `brandLogoSource` and `brandName` from the module under test, `src/app/utils/branding.ts`.

## Notes
- The tests stub env and globals with `vi.stubEnv` and `vi.stubGlobal` and never restore them in this file. The default-value tests rely on a clean state, so the Vitest config presumably unstubs between tests (e.g. `unstubEnvs`/`unstubGlobals`). That config isn't visible here.
- `brandLogoSource` takes the base as an argument, so tests don't depend on the real Vite base URL.
