---
source: tests/unit/ui/use-touch-friendly-size.spec.ts
source_sha256: ea9d66248ebb569ccef41667eaeb35b851e8cdd211acd451f23c4c58f45acd4a
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-15T05:43:22.654642+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-touch-friendly-size.spec.ts

## Purpose
Unit tests for the touch-friendly sizing composables in `src/ui/composables/use-touch-friendly-size.ts`. They check that row-action buttons stay compact with a mouse on a wide screen and grow for touch. Touch here means a narrow viewport (Vuetify's `mobile` flag) or a coarse primary pointer.

## Key elements
- **`mobile` ref**: a test-controlled stand-in for Vuetify's `mobile` flag. `vi.mock('vuetify', ...)` returns it from `useDisplay()`.
- **`stubPointer(coarse)`**: stubs the global `matchMedia` so only `(pointer: coarse)` can match, and it matches only when `coarse` is true. The returned stub has no-op `addEventListener` and `removeEventListener`.
- **`useTouchFriendlySize` tests**: a four-row table over the `mobile` × `coarse` combinations. It expects `'small'` only when both are false and `'large'` otherwise. A second test creates the composable with `mobile = false`, then sets `mobile = true`. It expects the existing result to become `'large'`.
- **`useTouchTarget` tests**: expect `undefined` when neither flag is set, and `TOUCH_TARGET_PX` when `mobile` or `coarse` is true.
- **`useTouchChipSize` tests**: expect `'small'` when neither flag is set and `'x-large'` when `mobile` or `coarse` is true.

Each case runs the composable inside `effectScope().run(...)` and reads `.value`.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to build the partial `MediaQueryList` object in `stubPointer`, typed as `MediaQueryList`.

## Notes
- The pointer test cases do not reset the stubbed global or the `mobile` ref between tests. Each case sets both values itself before it runs.
- The "follows the viewport" test only covers reactivity to `mobile`. It does not cover changes to the pointer media query.
