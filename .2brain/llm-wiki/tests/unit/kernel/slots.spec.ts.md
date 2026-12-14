---
source: tests/unit/kernel/slots.spec.ts
source_sha256: f4f9a6bc91024e57b2c920fb9314ca238387508aa6b84b5c29da1897f6485334
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:13:00.860182+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/slots.spec.ts

## Purpose
Vitest unit tests for the slot mechanism in `@/kernel/slots` and `collectModuleSlots` in `@/kernel/registry`. A slot lets one module contribute components to a place another module owns, with the owner reading them via `useSlot` without importing the contributor.

## Key elements
- `Alpha` / `Beta`: tiny inline components rendering `<i>alpha</i>` and `<i>beta</i>`, used as distinguishable slot contributions.
- `contributor(name, slots?)`: builds an `AppModule` with empty `routes` and the given `slots`.
- `mountOwner(provided?)`: mounts a host component that calls `useSlot('app-bar')` and renders each component. If `provided` is given, it is provided under `SLOTS_KEY`. If not, nothing is provided.
- `describe('collectModuleSlots')`:
  - Merges contributions per slot across modules, in module order (`[Alpha, Beta]`), skipping modules with no slots.
  - Returns `{}` when no module contributes.
- `describe('useSlot')`:
  - Renders provided components in order (`'alphabeta'`).
  - Renders nothing when nothing was provided, or when the slot has no contributions (`{}`).
  - Renders a slot owned by the shell (`'app-banners'`) in contribution order (`'betaalpha'`).

## Relationships
- Imports `collectModuleSlots` and the `AppModule` type from `@/kernel/registry`.
- Imports `SLOTS_KEY`, `useSlot` and the `Slots` type from `@/kernel/slots`.
- Uses `@vue/test-utils` `mount` and Vue's `defineComponent`/`h` for the host components.

## Notes
- `SLOTS_KEY` is cast `as symbol` when used as a computed key in `provide`.
- The tests simulate the composition root by providing the slots map directly. They do not run `collectModuleSlots` and `useSlot` together end to end.
- `useSlot` must handle a missing provider as well as a missing slot key. Both cases render empty output.
