---
source: src/ui/vuetify/icons.ts
source_sha256: 54b385d78a94ed7752bc44f9350c37ed109a54d8c4e8c59780e6b6fc1674c643
context_sha256: 0a1df6cc43422f30ff78adfe5322ac5ded5fb61fa62be1d02747e11e2604dc9b
generated_at: 2026-12-14T11:34:28.549205+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/vuetify/icons.ts

## Purpose
Makes `lucide-vue-next` the icon system for Vuetify. It avoids shipping the `@mdi/font` icon-font payload and keeps the app on one icon library, the one already used in views. It exports an alias map for the icon names Vuetify components use internally, and an icon-set renderer that turns an icon into a vnode.

## Key elements
- **`lucideAliases` (`IconAliases`)** maps Vuetify's internal icon names to lucide components. It has three groups of entries:
  - Component chrome: `close`, `cancel`, `clear`, `delete` (all `X`), `checkboxOn/Off/Indeterminate`, `radioOn/Off`, `sortAsc/Desc`, `expand`, `dropdown`, `subgroup`, `prev`, `next`, `first`, `last`, `unfold`, `loading`, `rating*`, `treeviewCollapse/Expand`, `calendar`, `clock`, `eyeDropper`, `upload`, and others.
  - Status icons: `success`, `info`, `warning` and `error` (the last two both use `CircleAlert`).
  - Hotkey glyphs, commented in the source as being for `v-hotkey` and similar: `color`, `command`, `ctrl`, `space`, `shift`, `alt`, `enter`, `arrowup/down/left/right`, `backspace`.
- **`lucideIconSet` (`IconSet`)** exposes a single `component(props: IconProps)` function.
  - It checks that `props.icon` is a function, meaning a lucide functional component. If it isn't, it throws `TypeError('lucide set got a non-component icon')`.
  - Otherwise it returns `h(props.icon, { size: '1.25em', strokeWidth: 2 })`. The size is relative to the surrounding text and is chosen to match Vuetify's default icon-font metrics.

## Relationships
- `src/ui/vuetify/index.ts` is the neighboring module in the dependency graph. It is the Vuetify setup entry point that would consume `lucideAliases` and `lucideIconSet` to register the icon system.

## Notes
- String and array `IconValue`s are not supported. Because of the `TypeError` check, an icon given as a string (e.g. an `mdi-*` class) or an array fails at render time.
- Views can pass lucide components directly to any `icon` prop. Those components go through `lucideIconSet.component` without needing an alias.
- Several aliases share one component: `ctrl` and `collapse` both use `ChevronUp`, and `ratingEmpty` and `ratingFull` both use `Star`. Lucide components rendered through this set cannot be told apart by alias.
- Size and stroke are hard-coded in the renderer, and callers cannot override them through this path.
