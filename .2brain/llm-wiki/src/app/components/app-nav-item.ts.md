---
source: src/app/components/app-nav-item.ts
source_sha256: 7f06e52c23e12b33f36b566e349f9736de7a55a8954bf4549974667eaab97c72
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:50:03.545692+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/app-nav-item.ts

## Purpose
Defines the `AppNavItem` interface, the shape of one navigation entry already resolved for the current visitor (translated, locale-prefixed, counted). It lives in a plain `.ts` file, not inside a `.vue` SFC, because a type exported from an SFC can't always be resolved by TypeScript-ESLint's type-aware rules. That produced `no-unsafe-*` noise in the components that used it. The module comment says two components import it from here.

## Key elements
- **`AppNavItem`** (interface, type-only module). Its fields:
  - `name: string`: route name, stable across locales. It is the render `key`.
  - `title: string`: translated label.
  - `group?: string`: translated heading of the group within the entry's menu. Adjacent entries (by `order`) that share one get the heading once, above the first.
  - `to: RouteLocationRaw`: locale-prefixed destination.
  - `icon?: Component`: Lucide icon before the label. If absent, no icon slot is rendered.
  - `badge?: number`: live count. If `undefined`, no badge is rendered.
  - `detail?: string`: live text beside the icon of a pinned entry. If `undefined`, none is rendered.
  - `pinned?: boolean`: the entry is lifted out of its section's menu onto the bar, beside the account menu.

## Relationships
No graph neighbors are listed, so there are no tracked interactions with other files. The file imports only the types `Component` (from `vue`) and `RouteLocationRaw` (from `vue-router`).

## Notes
- The file contains types only, with no runtime code.
- The type is plain data and nothing in it is SFC-specific. Keep it in a `.ts` file rather than moving it back into a component.
