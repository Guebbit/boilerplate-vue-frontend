---
source: tests/unit/ui/list-empty-state.spec.ts
source_sha256: d4320cc5e635b60cbeae3be75ce5b221eeff24ea2cf3c019c40b33ff119c6f69
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:28:23.468169+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/list-empty-state.spec.ts

## Purpose
Vitest unit spec for `ListEmptyState.vue`, the shared "no rows" state component. It pins the component's icon styling, the optional `actions` slot, and the forwarding of extra attributes to the Vuetify root element.

## Key elements
- `mountState(slots?)`: helper that mounts `ListEmptyState` with props `title: 'Nothing here'` and `icon: Inbox` (from `lucide-vue-next`), the attribute `data-test="empty"`, optional slots, and the `vuetify` plugin installed globally.
- Test "shows the title and a decorative secondary icon": checks the text contains the title, and that the rendered `svg` has the `text-secondary` class and `aria-hidden="true"`.
- Test "renders the actions slot only when given": checks that a `[data-test=go]` button is absent with no slots and present when an `actions` slot supplies it.
- Test "lets other attributes reach the root": checks the root element carries `data-test="empty"`.

## Relationships
This file has no graph neighbors. Its imports (the component under test, the shared Vuetify instance, `lucide-vue-next`, `@vue/test-utils`, `vitest`) are not tracked as dependency-graph neighbors.

## Notes
- Attribute pass-through is verified on the wrapper's root via `wrapper.attributes()`, which is how the spec confirms the attrs land on the Vuetify root.
- Slot content is passed as plain HTML strings.
