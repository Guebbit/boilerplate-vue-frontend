---
source: tests/support/unit/install-interceptors.ts
generated_at: 2026-12-14T12:04:41.118040+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/install-interceptors.ts

## Purpose
Test helper that registers the app's axios interceptors on the shared HTTP instance for specs that exercise the real instance. In production `src/main.ts` does this at boot. The http tier no longer installs interceptors on import (see `src/infrastructure/http/install.ts`), so specs must opt in explicitly.

## Key elements
- `installInterceptors(): Promise<void>`: dynamically imports `src/infrastructure/http/install.ts` (via the `@/infrastructure/http/install.ts` alias) and calls its `installHttpInterceptors()`, which wires every interceptor onto the current copy of the shared instance.

## Relationships
- The neighbor specs are the consumers: `src/modules/account/tests/session-refresh.spec.ts`, `tests/unit/app/forget-viewer-queries-session.spec.ts`, `tests/unit/infrastructure/http/http-etag.spec.ts`, `tests/unit/infrastructure/http/http-validate-responses.spec.ts` and `tests/unit/infrastructure/http/step-up.spec.ts`. They go through the real axios instance and need its interceptors registered.

## Notes
- The import is dynamic on purpose. After `vi.resetModules()`, a spec gets the fresh module instance's interceptor registry instead of the previous case's. Call it after each reset, not just once per file.
- Importing the http tier alone does not register any interceptors.
