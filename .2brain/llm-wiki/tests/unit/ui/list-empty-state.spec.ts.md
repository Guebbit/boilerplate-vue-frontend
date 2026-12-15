---
source: tests/unit/ui/list-empty-state.spec.ts
generated_at: 2026-12-14T12:44:37.792942+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/list-empty-state.spec.ts

## Purpose
Vitest unit spec for `ListEmptyState.vue`, the shared "no rows" state component. It pins the component's icon styling, the optional `actions` slot, and the forwarding of extra attributes to the root element.

## Key elements
- `mountState(slots)`: helper that mounts `ListEmptyState` with `title: 'Nothing here'`, the lucide `Inbox` icon, the attribute `data-test="empty"`, optional slots, and the Vuetify plugin installed globally.
- Test "shows the title and a decorative secondary icon": checks the title text is rendered. It also checks that the `svg` has the `text-secondary` class and `aria-hidden="true"`.
- Test "renders the actions slot only when given": checks that `[data-test=go]` is absent without the slot and present when an `actions` slot supplies a button.
- Test "lets other attributes reach the root": checks that `data-test` on the wrapper's root element equals `'empty'`.

## Relationships
- The dependency graph lists no neighbors for this file.
- Imports `ListEmptyState` from `@/ui/molecules/ListEmptyState.vue`, the component under test.
- Uses `@/ui/vuetify` as the plugin so the component renders with Vuetify.
- Imports the `Inbox` icon from `lucide-vue-next` to pass as the `icon` prop.
- Uses `mount` from `@vue/test-utils` and `describe`/`it`/`expect` from `vitest`.

## Notes
- Slots are passed as plain HTML strings, e.g. `{ actions: '<button data-test="go">Go</button>' }`.
- The attribute test relies on `attrs` passed at mount time, which `mountState` always sets.
