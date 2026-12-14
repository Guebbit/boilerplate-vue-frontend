---
source: tests/support/unit/mounted-vm.ts
generated_at: 2026-12-14T08:53:07.570936+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/mounted-vm.ts

## Purpose
Test-support module with two small helpers around `wrapper.vm` (the `@vue/test-utils` handle to a mounted component instance). It casts to `ComponentPublicInstance` once, in one place. TypeScript-ESLint cannot fully resolve a `.vue` SFC's instance type in a `VueWrapper`, so spelling out `wrapper.vm.$nextTick()` or `.vm.$emit(...)` at each call site would be flagged as unsafe.

## Key elements
- `HasVm` (internal interface): the minimal shape the helpers accept, `{ vm: unknown }`. Any wrapper from `mount()` or `findComponent()` satisfies it.
- `nextRenderTick(wrapper)`: returns the promise from `wrapper.vm.$nextTick()`, so a test can wait for the next DOM update.
- `emitOn(wrapper, event, ...arguments_)`: calls `$emit(event, ...arguments_)` directly on the instance and returns nothing. It is meant for simulating a child component's emit that a parent handler listens to, when the real DOM interaction isn't what the test is about.

## Relationships
The graph lists three unit specs as neighbors: `tests/unit/ui/data-table.spec.ts`, `tests/unit/ui/form-image-upload.spec.ts` and `tests/unit/ui/list-pagination.spec.ts`. They are related to this module in the dependency graph, and they presumably use these helpers in place of raw `wrapper.vm` calls. The module itself imports only the `ComponentPublicInstance` type from `vue`.

## Notes
- The cast is deliberate and follows the same reasoning as `asStub<T>()`, which is referenced in the file's header comment.
- `event` is typed as a plain `string`. The helpers do not check it against the component's declared emits.
- The parameter is named `arguments_` because `arguments` is reserved.
