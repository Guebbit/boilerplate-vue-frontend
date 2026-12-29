---
source: src/kernel/slots.ts
source_sha256: 3876fa9dfd27b3ded359ed924cfff4d19a1666c5773f79b4009fdce6cdd00a0f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:55:12.403401+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/slots.ts

## Purpose
Defines the extension-point mechanism (slots). A module *owns* a slot, meaning a place in one of its views. Other modules *contribute* components to it through their manifest's `slots` field. The owner calls `useSlot(name)` and renders whatever arrives, so it never imports its contributors. The dependency runs contributor → owner. For example, a product page can offer "add to cart" without `products` knowing the cart exists.

## Key elements
- **`SlotNames`** (interface): the registry of slot names. It declares the shell's slots and the framework's own: `app-bar`, `profile-sections`, `app-banners`, `app-dialogs`, `human-check`, `home` and `app-footer`. Each is typed `true`, and its doc comment describes where it renders and what props it receives. Modules add their own slots by declaration merging into this interface, in their `module.ts`.
- **`SlotName`** (type): `keyof SlotNames`, so it covers the built-in names plus any merged ones.
- **`Slots`** (type): `Partial<Record<SlotName, Component[]>>`, which maps a slot name to the components contributed to it, in module order.
- **`SLOTS_KEY`** (const): the Vue `InjectionKey<Slots>` (`Symbol('module-slots')`) under which the composition root provides the collected slots.
- **`useSlot(name)`**: injects `SLOTS_KEY` with a default of `{}` and returns the slot's `Component[]`. It returns `[]` when nothing is provided or nobody contributes.

## Relationships
No graph neighbors. The doc comment says the composition root gathers every enabled module's contributions once, through `collectModuleSlots`, which is defined elsewhere. The root provides the result under `SLOTS_KEY`. Owning views call `useSlot`. Contributing modules declare their components in the manifest `slots` field. `docs/understand/layers.md` covers the layering.

## Notes
- The kernel only imports `vue` (`inject`, plus types). It knows nothing about Pinia or what a slot's component does.
- Only the shell's slots and `profile-sections` are named here. Other slots are meant to be declared by their owning module through interface merging.
- If a module fills a slot whose owner isn't installed, `type-check-only` fails. This is intentional, because the contribution would have nowhere to render.
- Several slot comments say contributions receive no props. A contribution to `app-bar` must handle its own visibility, since it is mounted for guests too.
- `human-check` is the exception on props. It receives an optional `resetSignal` and emits `solved(token)`.
