---
source: tests/support/unit/mounted-vm.ts
generated_at: 2026-12-15T05:27:11.569305+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/mounted-vm.ts

## Purpose
Provides two small test helpers that operate on `wrapper.vm`, the handle `@vue/test-utils` gives to a mounted component instance. The `ComponentPublicInstance` cast is done once here instead of at every call site. TypeScript-ESLint can't fully resolve a `.vue` SFC's instance type inside a `VueWrapper`, so calling `wrapper.vm.$nextTick()` or `.vm.$emit(...)` directly would be flagged as unsafe.

## Key elements
- `HasVm` (internal interface): a minimal structural type, `{ vm: unknown }`. It matches anything returned by `mount()` or `findComponent()`.
- `nextRenderTick(wrapper)`: casts `wrapper.vm` to `ComponentPublicInstance` and returns its `$nextTick()` promise (`Promise<void>`). Use it to wait for the next DOM update.
- `emitOn(wrapper, event, ...arguments_)`: calls `$emit(event, ...arguments_)` on the wrapper's instance. It is meant for a child component's own emit that a parent handler is wired to, when triggering the real DOM interaction isn't the point of the test.

## Relationships
The unit specs `tests/unit/ui/data-table.spec.ts`, `tests/unit/ui/form-image-upload.spec.ts` and `tests/unit/ui/list-pagination.spec.ts` are listed as graph neighbors, so they presumably import these helpers instead of touching `wrapper.vm` directly. The file itself only imports the `ComponentPublicInstance` type from `vue`.

## Notes
- The cast follows the same reasoning as the `asStub<T>()` helper, as the module doc says: do the unsafe cast once, behind a name.
- The `event` argument is a plain `string`, so event names and payloads are not type-checked against the component's declared emits.
