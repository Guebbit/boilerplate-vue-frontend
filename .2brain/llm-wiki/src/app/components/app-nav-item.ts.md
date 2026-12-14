---
source: src/app/components/app-nav-item.ts
source_sha256: 7f06e52c23e12b33f36b566e349f9736de7a55a8954bf4549974667eaab97c72
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:02:09.220320+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/app-nav-item.ts

## Purpose
Defines the `AppNavItem` interface: a plain-data description of one navigation entry, already resolved for the current visitor (translated, locale-prefixed, counted). It lives in its own `.ts` file, rather than inside a `.vue` SFC, because a type exported from an SFC can't always be resolved by TypeScript-ESLint's type-aware rules. That caused `no-unsafe-*` noise once `allowComponentTypeUnsafety` stopped hiding it.

## Key elements
- `AppNavItem` (interface, the only export). Its fields:
  - `name: string`: route name, stable across locales. Used as the render `key`.
  - `title: string`: translated label.
  - `group?: string`: translated heading of the group the entry belongs to within its menu. Adjacent entries (by `order`) that share a group get the heading once, above the first.
  - `to: RouteLocationRaw`: locale-prefixed destination.
  - `icon?: Component`: Lucide icon shown before the label. If absent, no icon slot is rendered.
  - `badge?: number`: live count. If `undefined`, no badge is rendered.
  - `detail?: string`: live text beside the icon of a pinned entry. If `undefined`, none is rendered.
  - `pinned?: boolean`: lifts the entry out of its section's menu onto the bar, beside the account menu.

## Relationships
The dependency graph lists no neighbors. The file only has type-only imports of `Component` from `vue` and `RouteLocationRaw` from `vue-router`.

## Notes
- It is types only, with no runtime code.
- The type is deliberately kept out of any SFC. Don't move it back into a `.vue` file.
