---
source: tests/support/unit/mounted-vm.ts
source_sha256: 9da5394a047bc11bb42fec362ee038134ba804c0d808892d39d1600474d06a84
context_sha256: 75796620fa4e7fe1c47ae5bdcd025c6ce602d6f152f78b622b1894da682deeef
generated_at: 2026-12-29T06:19:58.249825+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/mounted-vm.ts

## Purpose
Provides two small test helpers around `wrapper.vm` (the mounted component instance from `@vue/test-utils`). The `ComponentPublicInstance` cast lives here once. TypeScript-ESLint cannot fully resolve a `.vue` SFC's instance type in a `VueWrapper`, so spelling out `wrapper.vm.$nextTick()` or `.vm.$emit(...)` at each call site would be unsafe.

## Key elements
- `HasVm` (internal interface): the minimal shape the helpers accept, `{ vm: unknown }`. Anything `mount()` or `findComponent()` returns satisfies it.
- `nextRenderTick(wrapper)`: casts `wrapper.vm` to `ComponentPublicInstance` and returns its `$nextTick()` promise (`Promise<void>`). Use it to wait for the next DOM update.
- `emitOn(wrapper, event, ...arguments_)`: calls `$emit(event, ...arguments_)` directly on the instance. It is meant for a child component's own emit that a parent handler listens to, when triggering the real DOM interaction is not the point of the test.

## Relationships
The listed neighbors are spec files across the account, locales, observability, personal-tokens, users and webhooks modules, plus `tests/unit/ui/data-table.spec.ts`. They are the consumers of these helpers, and the file imports only the `ComponentPublicInstance` type from `vue`. Its module comment says the cast follows the same reasoning as `asStub<T>()`, another typed-cast helper.

## Notes
- Both helpers accept any object with a `vm` property and do no runtime checks. The cast is type-level only.
- `emitOn` bypasses the DOM, so it does not exercise the real interaction that would normally trigger the emit.
- The `allowComponentTypeUnsafety` lint option is not used here. The module comment says it would only hide this typing problem.
