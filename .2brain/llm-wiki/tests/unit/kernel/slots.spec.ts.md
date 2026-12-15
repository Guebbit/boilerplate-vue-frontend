---
source: tests/unit/kernel/slots.spec.ts
source_sha256: f4f9a6bc91024e57b2c920fb9314ca238387508aa6b84b5c29da1897f6485334
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:28:31.337660+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/slots.spec.ts

## Purpose
Vitest unit tests for the slot mechanism in `src/kernel/slots.ts` and `collectModuleSlots` in `src/kernel/registry`. Slots let one module contribute components to a place owned by another module, and the owner reads them without importing the contributor.

## Key elements
- `Alpha`, `Beta`: minimal slot components rendering `<i>alpha</i>` and `<i>beta</i>`.
- `contributor(name, slots?)`: builds an `AppModule` with empty `routes` and the given slot contributions.
- `mountOwner(provided?)`: mounts a host component that calls `useSlot('app-bar')` and renders each returned component. When `provided` is given, it is injected under `SLOTS_KEY`. Otherwise nothing is provided.
- `describe('collectModuleSlots')`:
  - Merges contributions per slot in module order. Modules that contribute nothing are skipped.
  - Returns `{}` when no module contributes.
- `describe('useSlot')`:
  - Renders the provided components in order.
  - Renders nothing when nothing was provided at all.
  - Renders nothing for a slot that no module contributed to (`{}` provided).
  - Reads a shell-owned slot, `app-banners`, in contribution order (`betaalpha`).

## Relationships
Imports `collectModuleSlots` and the `AppModule` type from `@/kernel/registry`. Imports `SLOTS_KEY`, `useSlot` and the `Slots` type from `@/kernel/slots`. Uses `@vue/test-utils` `mount` and Vue's `defineComponent`/`h`. The graph lists no neighbors.

## Notes
- The tests inject slots by providing them directly under `SLOTS_KEY`, which stands in for the composition root. They do not run the real composition root.
- `SLOTS_KEY` is cast `as symbol` to use it as a computed key in `provide`.
- `useSlot` returns an array that is safe to `.map` when nothing is provided. The "nothing provided" and "no contribution" tests cover this.
