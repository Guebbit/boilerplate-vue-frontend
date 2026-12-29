---
source: tests/support/unit/forget-viewer-queries.ts
source_sha256: 931b9596bf7f21c1be8a41b090f4892ff0d0ef6bb375e1a9476e3bd0f1f207ed
context_sha256: dc3320fc529b136c9897def72d1ad5d3d73e3c100490c98ebfbf362a420418e2
generated_at: 2026-12-29T06:19:35.187793+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/forget-viewer-queries.ts

## Purpose
A unit-test helper that installs the app's "the next person starts empty" watcher the way `main.ts` does at boot. It exists so module specs that expect a person's cached records to be cleared when the viewer changes can get that behavior without importing `@/app` themselves, which modules are not allowed to do.

## Key elements
- `forgetViewerQueries(): void` is the only export. It calls `forgetQueriesOnViewerChange` from `@/app/forget-viewer-queries.ts` with a stub router. The stub's `currentRoute` is a `ref` holding `{ meta: {} }`.

## Relationships
- `src/modules/account/tests/auth-session.spec.ts` and `src/modules/account/tests/profile.spec.ts` are neighbors in the dependency graph. They are the module specs this helper is meant for. The file itself doesn't show how they call it.
- `tests/support/stub.ts` supplies `asStub`, which casts the partial router object to the type the watcher expects.
- `@/app/forget-viewer-queries.ts` holds the real watcher. This file only wires it up with a minimal router.

## Notes
- Call it after `setActivePinia`, because the watcher starts on the active pinia.
- Only the route's `meta` is read. An empty `meta` is treated as open to everybody, so no route guard or auth requirement applies in the stub.
