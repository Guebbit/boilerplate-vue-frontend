---
source: src/kernel/slots.ts
source_sha256: a6b647a8f74648c9094a56eea0e09c03d048e476e42504820511262e99d43d99
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:17:32.773677+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/slots.ts

## Purpose
Defines the extension-point mechanism ("slots") for the module system. A module *owns* a slot (a place in one of its views), and other modules *contribute* components to it via their manifest's `slots` field. The owner renders whatever arrives through `useSlot(name)` and never imports its contributors, so dependencies run contributor → owner (e.g. a product page can offer "add to cart" without `products` knowing about the cart).

## Key elements
- **`SlotNames`** (interface): maps every slot name to `true`. It holds the shell's slots and `profile-sections`; other modules add their own slots by declaration merging. Declared here:
  - `app-bar`: the shell's app bar, beside the account menu. Contributions own their own visibility because they are mounted for guests too.
  - `profile-sections`: the profile page's panel grid, between sessions and data export. Each contribution is one self-contained panel.
  - `app-banners`: inside `<v-main>`, above the hero.
  - `app-dialogs`: beside `DialogHost`.
  - `human-check`: any form view that sends an antibot token. Components emit `solved(token: string)`.
  - `home`: the shell's Home page.
  - `app-footer`: the shell's footer, under the links.
- **`SlotName`** (type): `keyof SlotNames`, including all merged-in slots.
- **`Slots`** (type): `Partial<Record<SlotName, Component[]>>`. It maps each slot name to its contributed components, in module order.
- **`SLOTS_KEY`**: the Vue `InjectionKey<Slots>` (`Symbol('module-slots')`) under which the collected slots are provided.
- **`useSlot(name)`**: injects `SLOTS_KEY` and returns that slot's `Component[]`. It returns an empty array if nothing is provided or no module contributes.

## Relationships
No dependency-graph neighbors are listed. The file's own comments and imports show these interactions:
- It imports only `inject` and the `Component` and `InjectionKey` types from `vue`.
- The composition root calls `collectModuleSlots` (not defined in this file) once over all enabled modules and provides the result under `SLOTS_KEY`.
- Owning modules extend `SlotNames` by declaration merging, and contributing modules declare their components in their manifest's `slots` field.

## Notes
- The kernel knows nothing about Pinia or what a slot's component does. It only names the shell's slots and `profile-sections`.
- A module that fills a slot whose owner module is not installed fails `type-check-only`. This is intentional, since the contribution would have nowhere to render.
- Each slot's owner documents the props its components receive. Most slots here receive nothing.
- `useSlot` calls `inject`, so it must run inside a component's `setup` (or another injection context).
