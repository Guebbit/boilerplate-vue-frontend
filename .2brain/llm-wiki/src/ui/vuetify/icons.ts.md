---
source: src/ui/vuetify/icons.ts
source_sha256: 54b385d78a94ed7752bc44f9350c37ed109a54d8c4e8c59780e6b6fc1674c643
context_sha256: 0a1df6cc43422f30ff78adfe5322ac5ded5fb61fa62be1d02747e11e2604dc9b
generated_at: 2026-12-14T08:36:49.409969+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/vuetify/icons.ts

## Purpose
Wires `lucide-vue-next` into Vuetify as its icon system. It keeps the app on a single icon library (lucide, already used in views) instead of shipping the `@mdi/font` icon-font payload. It exports an alias map for Vuetify's internal icon names and an icon set that renders them.

## Key elements
- **`lucideAliases: IconAliases`**: maps the icon names Vuetify components reference (`close`, `clear`, `checkboxOn`, `sortAsc`, `dropdown`, `loading`, `calendar`, `eyeDropper`, `upload`, and so on) to lucide components. It also includes hotkey glyph aliases (`command`, `ctrl`, `shift`, `alt`, `enter`, `space`, `backspace`, `arrowup`/`arrowdown`/`arrowleft`/`arrowright`, `color`) for `v-hotkey` and similar.
- **`lucideIconSet: IconSet`**: its `component(props)` function renders `props.icon` with `h(...)`, passing `size: '1.25em'` and `strokeWidth: 2` so icons match Vuetify's default icon-font sizing. It throws a `TypeError` if `props.icon` is not a function (a component).

## Relationships
- Consumed by `src/ui/vuetify/index.ts`, which presumably registers `lucideAliases` and `lucideIconSet` in Vuetify's `icons` config. That file isn't shown here, so the exact wiring is unverified.
- Views can pass lucide components directly to any `icon` prop, and this set will render them.

## Notes
- Several aliases share a component, so they look identical. `close`, `cancel`, `delete` and `clear` all use `X`. `expand`, `subgroup`, `dropdown` and `treeviewCollapse` all use `ChevronDown`. `ctrl` and `collapse` both use `ChevronUp`.
- `ratingEmpty` and `ratingFull` both map to `Star`, so they render identically.
- String or array icon values (which Vuetify's `IconValue` also allows) are not supported. They throw rather than falling back.
