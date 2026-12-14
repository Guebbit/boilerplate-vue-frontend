---
source: tests/unit/app/branding.spec.ts
generated_at: 2026-12-14T08:55:03.580107+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/branding.spec.ts

## Purpose
Vitest unit tests for `src/app/utils/branding.ts`, which exposes the two values a derived project changes to look like its own: the brand name and the brand logo. Each reads a deployment value with a build-time fallback, and the logo path is resolved against the app's base so sub-path deployments still find it.

## Key elements
- **`describe('brandName')`**
  - Defaults to `Guebbit` when nothing is configured.
  - Prefers the runtime value (`__APP_CONFIG.APP_NAME`, stubbed via `vi.stubGlobal`) over the build-time `VITE_APP_NAME` (stubbed via `vi.stubEnv`).
  - Falls back to `VITE_APP_NAME` when no runtime config exists.
- **`describe('brandLogoSource')`**, called with a base string (the tests use `'/app/'`):
  - With no configuration, returns the bundled `guebbit-logo-colored.png` under the base's `images/` path.
  - Resolves a configured `VITE_APP_LOGO` (the test uses a path with a leading slash) against the base, whatever leading slashes it carries.
  - Uses a complete URL unchanged when set through `__APP_CONFIG.APP_LOGO`. The `it.each` cases are `https://…`, protocol-relative `//…`, and `data:` URLs.

## Relationships
This file has no graph neighbors. It imports `brandName` and `brandLogoSource` from the module under test, `@/app/utils/branding.ts`.

## Notes
- The tests stub env vars and globals with `vi.stubEnv` / `vi.stubGlobal` and never restore them inside the file. The default-value tests only pass if stubs are reset between tests, so this presumably relies on Vitest config such as `unstubEnvs` / `unstubGlobals` or `restoreMocks`. The config is not visible here.
- Runtime config (`__APP_CONFIG`) takes precedence over the build-time `VITE_*` value.
