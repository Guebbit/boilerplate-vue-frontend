---
source: tests/support/unit/install-interceptors.ts
generated_at: 2026-12-19T06:31:47.409514+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/install-interceptors.ts

## Purpose
Test helper that registers the app's axios interceptors on the shared HTTP instance for specs that exercise the real instance. The app does this at boot, and the http tier no longer installs interceptors on import, so specs must opt in explicitly.

## Key elements
- `installInterceptors(): Promise<void>`: dynamically imports the HTTP install module (`@/infrastructure/http/install.ts`) and calls its `installHttpInterceptors()`, which wires every interceptor onto the current copy of the shared instance.

## Relationships
- Used by these specs that go through the real HTTP instance:
  - `src/modules/account/tests/session-refresh.spec.ts`
  - `tests/unit/app/forget-viewer-queries-session.spec.ts`
  - `tests/unit/infrastructure/http/http-etag.spec.ts`
  - `tests/unit/infrastructure/http/http-validate-responses.spec.ts`
  - `tests/unit/infrastructure/http/step-up.spec.ts`

## Notes
- The import is dynamic on purpose. A spec that calls `vi.resetModules()` gets the fresh instance's interceptor registry rather than the previous case's. Call `installInterceptors()` again after a reset.
- Nothing is installed until the returned promise resolves, so await it before making requests.
