---
source: tests/unit/ui/use-touch-friendly-size.spec.ts
generated_at: 2026-12-14T09:32:07.763226+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-touch-friendly-size.spec.ts

## Purpose
Vitest unit tests for the touch-sizing composables in `src/ui/composables/use-touch-friendly-size.ts`. They verify that row-action buttons stay compact (small) with a mouse on a wide screen and grow to a finger-friendly size when the viewport is mobile (below `sm`) or the primary pointer is coarse.

## Key elements
- **`mobile`**: a shared `ref(false)` standing in for Vuetify's `mobile` display flag; tests flip it directly.
- **`vi.mock('vuetify', ...)`**: replaces `useDisplay` so it returns `{ mobile }`.
- **`stubPointer(coarse)`**: stubs global `matchMedia` so only the `(pointer: coarse)` query matches, and only when `coarse` is true. Its `addEventListener`/`removeEventListener` are no-ops.
- **`useTouchFriendlySize` tests**: a table over mobile and coarse combinations. The result is `'small'` only when both are false, and `'large'` otherwise. One test checks the returned value reacts when `mobile` changes after creation.
- **`useTouchTarget` tests**: expects `undefined` when neither mobile nor coarse, and `TOUCH_TARGET_PX` when either is true.
- **`useTouchChipSize` tests**: expects `'small'` when neither is set, and `'x-large'` when either is.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to build the partial `MediaQueryList` object returned by the `matchMedia` stub.
- Also imports `TOUCH_TARGET_PX`, `useTouchChipSize`, `useTouchFriendlySize` and `useTouchTarget` from the module under test, `src/ui/composables/use-touch-friendly-size.ts` (imported through the `@/` alias).

## Notes
- Each composable is run inside `effectScope().run(...)` so it can be called outside a component. The scopes are never stopped.
- `stubPointer` is called before each composable is created in each test, and the stubs are never explicitly restored in this file.
- The `useTouchFriendlySize` table is the only one that includes the narrow and coarse case together. The other two tables omit it.
