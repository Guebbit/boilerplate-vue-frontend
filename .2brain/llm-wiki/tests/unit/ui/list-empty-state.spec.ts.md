---
source: tests/unit/ui/list-empty-state.spec.ts
generated_at: 2026-12-19T06:47:57.401935+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/list-empty-state.spec.ts

## Purpose
Vitest unit spec for the `ListEmptyState` molecule (`ListEmptyState.vue`), the shared "no rows" state. It pins the component's icon styling, its optional actions slot, and that extra attributes pass through to the Vuetify root element.

## Key elements
- `mountState(slots?)`: helper that mounts `ListEmptyState` with `title: 'Nothing here'`, the lucide `Inbox` icon, a `data-test="empty"` attribute, optional slot content, and the Vuetify plugin installed.
- Test "shows the title and a decorative secondary icon": checks the title text appears. It also checks that the rendered `svg` has the `text-secondary` class and `aria-hidden="true"`.
- Test "renders the actions slot only when given": checks that a `[data-test=go]` button is absent without an `actions` slot and present with one.
- Test "lets other attributes reach the root": checks that `data-test="empty"` appears on the wrapper's root element.

## Relationships
- No graph neighbors are listed for this file.
- Imports and mounts `ListEmptyState.vue` (via the `@/ui/molecules/` alias), the component under test.
- Uses the `@/ui/vuetify` plugin instance as a global plugin so Vuetify components render.
- Uses the `Inbox` icon from `lucide-vue-next` as the `icon` prop.
- Uses `mount` from `@vue/test-utils` and `describe`/`it`/`expect` from `vitest`.

## Notes
- The icon is passed as a component reference (`Inbox`), not a string name.
- The tests assert only the contract listed above (title, icon classes and aria, actions slot, attribute passthrough). They do not cover other props or styling.
