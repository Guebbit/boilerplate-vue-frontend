---
source: tests/support/unit/install-interceptors.ts
source_sha256: 621d8dfd889f71f499b8685956d95faac3d2ce83f57d8deec96bd6b94de3f6e5
context_sha256: 99b3038b8ee8bea9fe0587a1df06b4742baaa6c6b81859b52f435c98d876fa83
generated_at: 2026-12-29T05:15:40.745486+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/install-interceptors.ts

## Purpose
A unit-test helper that registers the app's axios interceptors on the shared HTTP instance. In production `src/main.ts` does this at boot, and the http tier no longer does it on import. Specs that exercise the real shared instance therefore have to install the interceptors themselves.

## Key elements
- `installInterceptors()`: returns `Promise<void>`. It dynamically imports `@/infrastructure/http/install.ts`, then calls its `installHttpInterceptors()`, which wires every interceptor onto the current copy of the shared instance.

## Relationships
- Wraps `installHttpInterceptors` from `src/infrastructure/http/install.ts`, the same install step `src/main.ts` runs at boot.
- The neighbor specs are the consumers, as the graph relationships indicate. They cover the admin-key session, note-edit unsaved state, viewer-queries session forgetting, the password-question router, and the HTTP tier (etag, response validation, step-up). They exercise the real shared instance and call this helper to get the interceptors on it.

## Notes
- The import is dynamic on purpose. A spec that calls `vi.resetModules()` gets the fresh instance's registry rather than the previous case's. A static import would bind to the stale module copy.
- Call it again after each module reset, because it only affects the current copy of the shared instance.
