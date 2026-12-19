---
source: tests/support/unit/install-interceptors.ts
generated_at: 2026-12-19T04:36:19.049077+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/install-interceptors.ts

## Purpose
Test helper that registers the app's axios interceptors on the shared HTTP instance for specs that exercise the real instance. In production, `src/main.ts` does this at boot. The http tier no longer installs interceptors on import (see `src/infrastructure/http/install.ts`), so specs must opt in explicitly.

## Key elements
- `installInterceptors()`: returns `Promise<void>`. It dynamically imports `src/infrastructure/http/install.ts` (via the `@/infrastructure/http/install.ts` alias), then calls `installHttpInterceptors()` to wire every interceptor onto the current copy of the shared instance.

## Relationships
- Intended for specs that use the real shared HTTP instance, such as these neighbors:
  - `tests/unit/infrastructure/http/http-etag.spec.ts`
  - `tests/unit/infrastructure/http/http-validate-responses.spec.ts`
  - `tests/unit/infrastructure/http/step-up.spec.ts`
  - `tests/unit/app/forget-viewer-queries-session.spec.ts`
  - `src/modules/admin-key/tests/session.spec.ts`

## Notes
- The import is dynamic on purpose. After `vi.resetModules()`, the helper registers on the fresh instance's registry, not the previous case's. Call it after a reset, once per fresh module graph.
- A spec that goes through the real instance without calling it will have no interceptors registered.
