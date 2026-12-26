---
source: tests/support/unit/install-interceptors.ts
source_sha256: 621d8dfd889f71f499b8685956d95faac3d2ce83f57d8deec96bd6b94de3f6e5
context_sha256: b1946aa85ce2828dc70437836aa2c7af986191ef72f4217c64b13a03c4b87cc1
generated_at: 2026-12-24T23:25:26.280998+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/install-interceptors.ts

## Purpose
Test helper that registers the app's axios interceptors on the shared HTTP instance, for specs that go through the real instance. In production, `src/main.ts` does this at boot. The http tier no longer installs interceptors on import (see `src/infrastructure/http/install.ts`), so specs must opt in explicitly.

## Key elements
- `installInterceptors(): Promise<void>`: dynamically imports `src/infrastructure/http/install.ts` (via the `@/infrastructure/http/install.ts` alias) and calls its `installHttpInterceptors()`. This wires every interceptor onto the current copy of the shared instance.

## Relationships
- Is a dependency of the neighboring specs, which use it to get a real, interceptor-equipped HTTP instance:
  - `src/modules/admin-key/tests/session.spec.ts`
  - `tests/unit/app/forget-viewer-queries-session.spec.ts`
  - `tests/unit/infrastructure/http/http-etag.spec.ts`
  - `tests/unit/infrastructure/http/http-validate-responses.spec.ts`
  - `tests/unit/infrastructure/http/step-up.spec.ts`

## Notes
- The import is dynamic on purpose. After a spec calls `vi.resetModules()`, the call picks up the fresh instance's interceptor registry, not the previous case's.
- Call it again after each module reset, because it only wires the copy of the instance that is current at call time.
