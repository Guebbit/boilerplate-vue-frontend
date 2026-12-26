---
source: tests/support/unit/install-interceptors.ts
source_sha256: 621d8dfd889f71f499b8685956d95faac3d2ce83f57d8deec96bd6b94de3f6e5
context_sha256: 6d6b6f57319cac9353dd65b28fef48900dec97dbf023fe85b9490876f731e3e3
generated_at: 2026-12-24T23:48:30.024747+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/install-interceptors.ts

## Purpose
Test helper that registers the app's axios interceptors on the shared HTTP instance, for specs that go through the real instance. In production, `src/main.ts` does this at boot. The http tier no longer installs interceptors on import (see `src/infrastructure/http/install.ts`), so specs must opt in explicitly.

## Key elements
- `installInterceptors(): Promise<void>`: dynamically imports `@/infrastructure/http/install.ts` (the `@/` alias for `src/`) and calls its `installHttpInterceptors()`, which wires every interceptor onto the current copy of the shared instance.

## Relationships
- Used by these specs, which need the real interceptors on the shared instance:
  - `src/modules/account/tests/session-refresh.spec.ts`
  - `tests/unit/app/forget-viewer-queries-session.spec.ts`
  - `tests/unit/infrastructure/http/http-etag.spec.ts`
  - `tests/unit/infrastructure/http/http-validate-responses.spec.ts`
  - `tests/unit/infrastructure/http/step-up.spec.ts`

## Notes
- The import is dynamic on purpose. A spec that calls `vi.resetModules()` then gets the fresh instance's interceptor registry, not the previous case's. Call `installInterceptors()` again after each reset.
- A static import of the install module would bind to the first module copy and defeat this.
