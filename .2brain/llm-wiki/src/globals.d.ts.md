---
source: src/globals.d.ts
source_sha256: 45006b3512aaf244cccf79afa7013693d2ec7d94e77b69a386005c9096c2e90c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:54:14.166248+00:00
model: claude-code:claude-sonnet-5-5
---

# src/globals.d.ts

## Purpose
Ambient type declarations for globals that Vite's `define` option replaces with literal values at build time. These identifiers don't exist at runtime, so they are declared here for the type checker instead of being imported.

## Key elements
- `__APP_VERSION__: string` — this package's own version from `package.json`. Per the file's comment, it supplies the default Faro `appVersion` telemetry tag in `src/infrastructure/observability/config.ts`.

## Relationships
None. This file has no graph neighbors.

## Notes
- `__APP_VERSION__` is deliberately not a `VITE_*` env var. It must always match what was actually built, so an operator can't override it by accident.
- The file contains only `declare const` declarations and no runtime code. The actual value is injected by the Vite `define` config, which is not shown here.
