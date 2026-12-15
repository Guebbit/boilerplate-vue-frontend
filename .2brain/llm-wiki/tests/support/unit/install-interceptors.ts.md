---
source: tests/support/unit/install-interceptors.ts
generated_at: 2026-12-15T05:26:43.389489+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/install-interceptors.ts

## Purpose
Test helper that registers the app's axios interceptors on the shared HTTP instance for specs that exercise the real instance. In production, `src/main.ts` does this at boot. The http tier no longer installs interceptors on import (see `src/infrastructure/http/install.ts`), so specs must opt in explicitly.

## Key elements
- `installInterceptors()`: returns `Promise<void>`. It dynamically imports `src/infrastructure/http/install.ts` (aliased `@/infrastructure/http/install.ts` in the code), then calls `installHttpInterceptors()` to wire every interceptor onto the current copy of the shared instance.

## Relationships
- Wraps `installHttpInterceptors` from `src/infrastructure/http/install.ts`.
- Neighboring specs that go through the real HTTP instance use it to get interceptors installed:
  - `tests/unit/infrastructure/http/http-etag.spec.ts`
  - `tests/unit/infrastructure/http/http-validate-responses.spec.ts`
  - `tests/unit/infrastructure/http/step-up.spec.ts`
  - `src/modules/admin-key/tests/session.spec.ts`
  - `tests/unit/app/forget-viewer-queries-session.spec.ts`

## Notes
- The import is dynamic on purpose. A spec that calls `vi.resetModules()` then gets the fresh instance's interceptor registry, not the one from the previous case.
- Call it again after each module reset, because each reset yields a new instance with no interceptors installed.
