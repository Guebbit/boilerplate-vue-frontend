---
source: tests/unit/ui/use-touch-friendly-size.spec.ts
source_sha256: ea9d66248ebb569ccef41667eaeb35b851e8cdd211acd451f23c4c58f45acd4a
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-14T12:48:34.775108+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-touch-friendly-size.spec.ts

## Purpose
Unit tests for the touch-sizing composables in `src/ui/composables/use-touch-friendly-size.ts`. They check that row-action buttons stay compact with a mouse on a wide screen. The same buttons grow to a finger-friendly size on a narrow viewport (Vuetify's `mobile` flag) or when the primary pointer is coarse.

## Key elements
- **`mobile` ref**: stands in for Vuetify's `mobile` flag. The test file mutates it directly.
- **`vi.mock('vuetify')`**: replaces `useDisplay` so it returns `{ mobile }`.
- **`stubPointer(coarse)`**: stubs the global `matchMedia`. Only the query `(pointer: coarse)` can match, and it matches only when `coarse` is true. The `addEventListener` and `removeEventListener` stubs are no-ops.
- **`useTouchFriendlySize` tests**: a table covers all four mobile and coarse combinations.
  - Wide screen with a fine pointer gives `'small'`.
  - Every other combination gives `'large'`.
  - A separate test confirms the returned value reacts when `mobile` flips after creation.
- **`useTouchTarget` tests**: return `undefined` when neither condition holds. Otherwise they return `TOUCH_TARGET_PX`.
- **`useTouchChipSize` tests**: return `'small'` by default and `'x-large'` when mobile or coarse.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to build the fake `MediaQueryList` returned by the `matchMedia` stub.

## Notes
- Each composable is run inside `effectScope().run(...)` and read through `.value`.
- Every case sets `mobile` and calls `stubPointer` itself. `mobile` is module-level shared state, so tests depend on that explicit setup.
- The `useTouchTarget` table has no mobile-and-coarse row.
