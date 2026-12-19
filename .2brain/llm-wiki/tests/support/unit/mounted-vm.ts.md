---
source: tests/support/unit/mounted-vm.ts
source_sha256: 9da5394a047bc11bb42fec362ee038134ba804c0d808892d39d1600474d06a84
context_sha256: a2861a4306109be63cfb9a0456cf425b7ad04f565137f5229d992c80ee2e2419
generated_at: 2026-12-19T04:36:43.914515+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/mounted-vm.ts

## Purpose
Two small test helpers that wrap `wrapper.vm` (the `@vue/test-utils` handle to a mounted component instance). The `ComponentPublicInstance` cast lives here once, because TypeScript-ESLint cannot fully resolve a `.vue` SFC's instance type in a `VueWrapper`. That keeps unsafe `wrapper.vm.$nextTick()` and `.vm.$emit(...)` calls out of the specs.

## Key elements
- `HasVm` (internal interface): `{ vm: unknown }`. This is the minimal shape accepted from `mount()` or `findComponent()` results.
- `nextRenderTick(wrapper)`: casts `wrapper.vm` to `ComponentPublicInstance` and returns its `$nextTick()` promise, so a test can wait for the next DOM update.
- `emitOn(wrapper, event, ...arguments_)`: casts `wrapper.vm` and calls `$emit(event, ...arguments_)`. It is meant for emitting a child component's event that a parent handler is wired to, when triggering the real DOM interaction is not the point of the test.

## Relationships
The unit specs `tests/unit/ui/data-table.spec.ts`, `tests/unit/ui/form-image-upload.spec.ts` and `tests/unit/ui/list-pagination.spec.ts` are the neighbors in the graph. They sit alongside this helper, which exists for specs like these. The file itself imports only the `ComponentPublicInstance` type from `vue`.

## Notes
- `emitOn` does not check `event` against the component's declared emits. The name is a plain `string`.
- The cast follows the same reasoning as `asStub<T>()`. The module comment says it is "the same reasoning", so that helper is a sibling of this one.
