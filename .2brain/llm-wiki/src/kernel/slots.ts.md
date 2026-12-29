---
source: src/kernel/slots.ts
source_sha256: 3876fa9dfd27b3ded359ed924cfff4d19a1666c5773f79b4009fdce6cdd00a0f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:10:22.077267+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/slots.ts

## Purpose
Defines the kernel's extension-point mechanism. A module *owns* a slot (a place in one of its views) and other modules *contribute* components to it through their manifest's `slots` field. The owner reads `useSlot(name)` and renders whatever arrived, so it never imports its contributors. The dependency runs contributor → owner. For example, the product page can offer "add to cart" without `products` knowing the cart exists.

## Key elements
- **`SlotNames`** (interface): the registry of every slot name. It declares the shell's and framework's slots here: `app-bar`, `profile-sections`, `app-banners`, `app-dialogs`, `human-check`, `home` and `app-footer`. Other modules add their own slots by declaration merging in their `module.ts`. Each slot's owner documents the props its components receive.
- **`SlotName`** (type): `keyof SlotNames`, so it covers the kernel's slots and every merged-in slot.
- **`Slots`** (type): `Partial<Record<SlotName, Component[]>>`. It maps a slot name to the components contributed there, in module order.
- **`SLOTS_KEY`** (`InjectionKey<Slots>`): the Vue injection key under which the composition root provides the collected slots.
- **`useSlot(name)`**: injects the slots and returns the components for `name`. It returns `[]` if nothing is provided or nothing contributes.

## Relationships
The graph lists no neighbors. The doc comments describe these interactions, but none are imported here:
- The composition root collects every enabled module's contributions once with `collectModuleSlots` and provides them under `SLOTS_KEY`.
- Owning views call `useSlot`.
- Contributing modules fill slots through their manifest's `slots` field.
- Modules extend `SlotNames` from their own `module.ts`. `docs/understand/layers.md` covers this.

The only import is `inject` and the types from `vue`.

## Notes
- The kernel knows nothing about Pinia or what a slot's component does. It only holds the name-to-components mapping.
- Slot props are not typed here. `SlotNames` values are just `true`, and the doc comments describe the props. For example, `human-check` takes an optional `resetSignal` and emits `solved(token)`.
- A module that fills a slot whose owner module is not installed fails `type-check-only`. This is intentional, because the fill has nowhere to render.
- Some slots are mounted for guests too. A contribution to `app-bar` must handle its own visibility.
