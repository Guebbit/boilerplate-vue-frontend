---
source: tests/unit/ui/list-empty-state.spec.ts
source_sha256: d4320cc5e635b60cbeae3be75ce5b221eeff24ea2cf3c019c40b33ff119c6f69
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-25T00:02:22.291941+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/list-empty-state.spec.ts

## Purpose
Vitest unit spec for `ListEmptyState.vue`, the shared "no rows" component. It pins the component's title and icon rendering, its optional `actions` slot, and the forwarding of extra attributes to the Vuetify root element.

## Key elements
- `mountState(slots?)` — local helper that mounts `ListEmptyState` with `title: 'Nothing here'`, `icon: Inbox` (from `lucide-vue-next`), and the attribute `data-test="empty"`. It installs the Vuetify plugin and accepts optional slot content.
- Test "shows the title and a decorative secondary icon" — asserts the text contains the title. It also asserts the `svg` has the `text-secondary` class and `aria-hidden="true"`.
- Test "renders the actions slot only when given" — asserts that a `[data-test=go]` button is absent without the `actions` slot and present with it.
- Test "lets other attributes reach the root" — asserts that `data-test="empty"` appears on the wrapper's root element.

## Relationships
- The dependency graph lists no neighbors for this file.
- It uses `mount` from `@vue/test-utils` and the `Inbox` icon from `lucide-vue-next`.

## Notes
- The tests check the `text-secondary` class and `aria-hidden` on the raw `svg`, so they depend on the icon's rendered markup rather than on a component API.
- The attribute-forwarding test only checks the root element returned by `wrapper.attributes()`.
