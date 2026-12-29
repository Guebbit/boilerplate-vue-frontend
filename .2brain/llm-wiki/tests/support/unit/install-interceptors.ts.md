---
source: tests/support/unit/install-interceptors.ts
source_sha256: 621d8dfd889f71f499b8685956d95faac3d2ce83f57d8deec96bd6b94de3f6e5
context_sha256: 7554fee07c3708e2a857f88c93f0e5995ffb9cdf6e680b11e9a3cd999872e040
generated_at: 2026-12-29T06:19:45.242114+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/install-interceptors.ts

## Purpose
Test helper that registers the app's axios interceptors on the shared HTTP instance for specs that exercise the real instance. `src/main.ts` does this at boot, and the http tier no longer does it on import (see `src/infrastructure/http/install.ts`), so specs must opt in explicitly.

## Key elements
- `installInterceptors(): Promise<void>`: dynamically imports `@/infrastructure/http/install.ts` and calls its `installHttpInterceptors()`, which wires every interceptor onto the current copy of the shared instance.

## Relationships
- Wraps `installHttpInterceptors` from `src/infrastructure/http/install.ts`.
- Used by the neighboring specs, which go through the real HTTP instance:
  - Account module: `locale-preference-etag`, `session-refresh`, `stay-signed-in-lost`.
  - Notes module: `note-edit-unsaved`.
  - Users module: `user-edit-after-create`.
  - App tests: `forget-viewer-queries-session`, `router/password-question`.
  - HTTP infrastructure tests: `http-etag`, `http-validate-responses`, `step-up`.

## Notes
- The import is dynamic on purpose. After a spec calls `vi.resetModules()`, calling `installInterceptors()` registers on the fresh instance, not the previous case's.
- Call it again after each module reset, since the registration applies only to the current copy of the instance.
