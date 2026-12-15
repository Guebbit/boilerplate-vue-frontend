---
source: src/kernel/slots.ts
source_sha256: a6b647a8f74648c9094a56eea0e09c03d048e476e42504820511262e99d43d99
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:05:33.189680+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/slots.ts

## Purpose
Defines the extension-point mechanism ("slots") of the kernel. A module *owns* a slot (a place in one of its views); other modules *contribute* components to it via their manifest's `slots` field. The owner calls `useSlot(name)` and renders whatever arrives, so dependencies run contributor → owner and the owner never imports its contributors (e.g. a product page can offer "add to cart" without `products` knowing the cart exists).

## Key elements
- **`SlotNames`** (interface): the registry of every slot name. It declares the shell's slots and `profile-sections` here; all other slots are added by the owning module via declaration merging in its `module.ts`. Declared slots:
  - `app-bar`: shell app bar, beside the account menu. Mounted for guests too, so contributions manage their own visibility.
  - `profile-sections`: profile page panel grid, between sessions and data export.
  - `app-banners`: shell, inside `<v-main>` above the hero.
  - `app-dialogs`: shell, beside `DialogHost`.
  - `human-check`: any form view that sends an antibot token. Components emit `solved(token: string)`.
  - `home`: the shell's Home page.
  - `app-footer`: shell footer, under the links.
- **`SlotName`**: `keyof SlotNames`, covering the declared slots plus every merged-in one.
- **`Slots`**: `Partial<Record<SlotName, Component[]>>`, mapping slot name to contributed components in module order.
- **`SLOTS_KEY`**: Vue `InjectionKey<Slots>` (`Symbol('module-slots')`) under which the composition root provides the collected slots.
- **`useSlot(name)`**: injects `SLOTS_KEY` (default `{}`) and returns that slot's `Component[]`, or `[]` when nothing is provided or nobody contributes.

## Relationships
No dependency-graph neighbors. The file imports only `inject` and the `Component` and `InjectionKey` types from `vue`. By its doc comments, the composition root gathers contributions with `collectModuleSlots` (not defined here) and provides them under `SLOTS_KEY`.

## Notes
- The kernel doesn't know about Pinia or what a slot's component does. It only transports components.
- Each slot's owner documents the props its components receive. Most slots here receive none.
- A module that fills a slot whose owner module isn't installed fails `type-check-only`. This is intentional, because the contribution would have nowhere to render.
- `useSlot` uses `inject`, so it must be called in a component's `setup` (or another injection context).
