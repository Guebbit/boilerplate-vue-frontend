---
source: tests/unit/ui/card-detail.spec.ts
generated_at: 2026-12-14T12:42:15.138731+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/card-detail.spec.ts

## Purpose
Vitest unit tests for the `CardDetail.vue` organism, the detail-page card shell. They cover its heading, the only part with logic. The heading renders when a `title` is given and is omitted otherwise, so a card used as a bare shell stays bare.

## Key elements
- `mountCard(props, slots)`: helper that mounts `CardDetail` with the Vuetify plugin. It always supplies a default slot containing `<p data-test="body">`, and the `slots` argument can add or override slots.
- `describe('CardDetail heading')` has three tests:
  - **No title:** no `h3` is rendered, but the default slot body still is.
  - **Title and subtitle:** the title renders in an `h3`. The subtitle renders in `p.mt-1` only when a `subtitle` prop is given.
  - **`title-actions` slot:** content passed to this slot renders when a title is set.

## Relationships
- The file has no graph neighbors. It is a standalone test file.
- It imports `CardDetail` from `@/ui/organisms/CardDetail.vue` (the component under test) and the shared Vuetify instance from `@/ui/vuetify`, which it installs as a global plugin for each mount.

## Notes
- Assertions rely on markup: the `h3` tag, the `p.mt-1` class, and `data-test` attributes. Changing the heading's tag or spacing class will break these tests.
- The `title-actions` test only passes `title`, so it doesn't check whether the slot renders without a title.
