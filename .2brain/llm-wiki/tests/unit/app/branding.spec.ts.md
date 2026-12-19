---
source: tests/unit/app/branding.spec.ts
source_sha256: ad8a7c3e44be2ec8ac175445518efbe6cef112b0bc069aa07d25a0d2f282a11c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T04:37:23.196197+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/branding.spec.ts

## Purpose
Vitest unit tests for `src/app/utils/branding.ts`, the two values a derived project changes to give the app its own identity: the brand name and the brand logo. Each reads a deployment value and falls back to a build-time one. The logo path is also resolved against the app's base, so a sub-path deployment still finds it.

## Key elements
- **`brandName` tests**
  - Defaults to `Guebbit` when nothing is configured.
  - Prefers the runtime `__APP_CONFIG.APP_NAME` over the build-time `VITE_APP_NAME`.
  - Falls back to `VITE_APP_NAME` when no runtime value exists.
- **`brandLogoSource` tests**
  - With nothing configured, `brandLogoSource` called with a base of `/app/` returns the bundled logo path under that base (`guebbit-logo-colored.png` in an `images/` folder).
  - A configured `VITE_APP_LOGO` is resolved against the base, whatever leading slashes it carries. The test uses a value with a single leading slash and expects it appended to the base.
  - A complete URL set through `__APP_CONFIG.APP_LOGO` is returned unchanged. The cases are `https://…`, protocol-relative `//…` and `data:` URLs (`it.each`).

## Relationships
No graph neighbors. The file imports only `brandLogoSource` and `brandName` from the module under test, plus `describe`, `expect`, `it` and `vi` from `vitest`.

## Notes
- The tests set configuration with `vi.stubEnv` (build-time `VITE_*` values) and `vi.stubGlobal('__APP_CONFIG', …)` (runtime values).
- The file never unstubs these values itself. Tests that expect defaults, such as the first one in each `describe`, depend on stubs being cleared between tests. That is probably done in the Vitest config (e.g. `unstubEnvs` and `unstubGlobals`), but this file doesn't show it.
- The test titles describe the precedence as runtime value first, then build-time value, then the built-in default.
