---
source: tests/unit/ui/card-detail.spec.ts
generated_at: 2026-12-19T06:46:28.523143+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/card-detail.spec.ts

## Purpose
Vitest unit tests for `CardDetail.vue`, the detail-page card shell. They check that the heading is the only conditional logic: it renders when a `title` is given, and not at all otherwise, so a card used as a bare shell stays bare.

## Key elements
- `mountCard(props, slots)`: helper that mounts `CardDetail` with the Vuetify plugin. It always supplies a default slot (`<p data-test="body">body</p>`), and the caller's slots are merged over it.
- `describe('CardDetail heading')` with three tests:
  - **No title:** no `h3` is rendered, but the default-slot body still is.
  - **Title and subtitle:** the title renders in an `h3`. The subtitle renders in `p.mt-1` only when a `subtitle` is given.
  - **`title-actions` slot:** content passed to this slot renders when a title is present.

## Relationships
The file has no graph neighbors. It is a standalone test module. Its only dependencies are the component under test (`CardDetail.vue`), the shared Vuetify instance, and the `vitest` and `@vue/test-utils` libraries.

## Notes
- Assertions select by markup (`h3`, `p.mt-1`) and by `data-test` attributes. Changing the heading tag or the subtitle's spacing class would break these tests.
- The `title-actions` test only covers the case where a title is given. It doesn't check whether the slot renders without a title.
