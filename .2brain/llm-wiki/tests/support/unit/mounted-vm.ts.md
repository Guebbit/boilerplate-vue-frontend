---
source: tests/support/unit/mounted-vm.ts
source_sha256: 9da5394a047bc11bb42fec362ee038134ba804c0d808892d39d1600474d06a84
context_sha256: 012a326ae1052be70d3d499a0ac2a25735ed1db83dc0e66f34596b464ee6f1a8
generated_at: 2026-12-14T12:05:28.167524+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/mounted-vm.ts

## Purpose
Provides two small test helpers around `wrapper.vm` (the `@vue/test-utils` handle to a mounted component instance). The `ComponentPublicInstance` cast is done once here, because TypeScript-ESLint cannot fully resolve a `.vue` SFC's instance type in a `VueWrapper`. That makes a raw `wrapper.vm.$nextTick()` or `.vm.$emit(...)` unsafe at every call site. Specs call these helpers instead.

## Key elements
- `HasVm` (internal interface): the minimal wrapper shape, `{ vm: unknown }`. Any object from `mount()` or `findComponent()` satisfies it.
- `nextRenderTick(wrapper)`: returns `wrapper.vm.$nextTick()`, a `Promise<void>` that resolves on the next DOM update.
- `emitOn(wrapper, event, ...arguments_)`: calls `wrapper.vm.$emit(event, ...arguments_)` directly on the instance. It returns `void`.

## Relationships
The graph neighbors are the specs that use these helpers:
- Module specs: `profile-avatar-panel.spec.ts`, `reauth-dialog.spec.ts`, `entries-import-dialog.spec.ts`, `admin-audit-tab.spec.ts`, `user-edit-view.spec.ts`, `user-target-view.spec.ts` and `webhook-deliveries-rows.spec.ts`.
- UI specs: `tests/unit/ui/data-table.spec.ts`, `form-image-upload.spec.ts` and `list-pagination.spec.ts`.

The file imports only the `ComponentPublicInstance` type from `vue`.

## Notes
- `emitOn` is meant for a child component's own emit, where a parent handler is wired to it and simulating the real DOM interaction is not the point of the test.
- The file's doc comment says the cast follows the same reasoning as `asStub<T>()`: one cast behind a name rather than repeated casts at call sites.
- The `event` parameter is a plain `string`, so event names and payloads are not type-checked against the component's declared emits.
