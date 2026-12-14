---
source: tests/support/unit/install-interceptors.ts
generated_at: 2026-12-14T08:52:26.968523+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/install-interceptors.ts

## Purpose
Test helper that registers the app's axios interceptors on the shared HTTP instance for specs that exercise the real instance. `src/main.ts` does this at boot, and the http tier no longer installs interceptors on import (see `src/infrastructure/http/install.ts`), so specs must opt in explicitly.

## Key elements
- `installInterceptors(): Promise<void>`: dynamically imports `src/infrastructure/http/install.ts` (via the `@/infrastructure/http/install.ts` alias) and calls its `installHttpInterceptors()`, wiring every interceptor onto the current copy of the shared instance.

## Relationships
- Wraps `installHttpInterceptors` from `src/infrastructure/http/install.ts`.
- Intended for specs that go through the real shared axios instance, including the listed neighbors:
  - `src/modules/admin-key/tests/session.spec.ts`
  - `tests/unit/app/forget-viewer-queries-session.spec.ts`
  - `tests/unit/infrastructure/http/http-etag.spec.ts`
  - `tests/unit/infrastructure/http/http-validate-responses.spec.ts`
  - `tests/unit/infrastructure/http/step-up.spec.ts`

## Notes
- The import is dynamic on purpose. After a spec calls `vi.resetModules()`, calling `installInterceptors()` registers on the fresh instance's registry rather than the previous case's. A static import would not pick up the fresh copy.
- Call it again after each module reset, since it only affects the instance current at call time.
