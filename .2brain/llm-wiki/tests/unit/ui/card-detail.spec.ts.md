---
source: tests/unit/ui/card-detail.spec.ts
generated_at: 2026-12-14T09:26:06.469834+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/card-detail.spec.ts

## Purpose
Vitest unit tests for `CardDetail.vue`, the detail-page card shell. The only logic under test is the heading: it renders when a `title` is given (with an optional subtitle and an actions slot beside it) and is omitted otherwise, so a card used as a bare shell stays bare.

## Key elements
- `mountCard(props, slots)`: test helper that mounts `CardDetail` with the given props and slots. It always supplies a default slot (`<p data-test="body">body</p>`) and installs the shared `vuetify` plugin.
- `describe('CardDetail heading')` contains three tests:
  - **No title:** no `h3` is rendered, but the default-slot body still renders.
  - **Title and subtitle:** `h3` shows the title. The subtitle (`p.mt-1`) appears only when `subtitle` is passed.
  - **`title-actions` slot:** slot content (`[data-test=act]`) renders when a title is present.

## Relationships
This file has no graph neighbors. It is a standalone spec that imports the component under test (`CardDetail.vue`) and the shared `vuetify` instance, plus `mount` from `@vue/test-utils` and `describe`/`it`/`expect` from `vitest`. It installs `vuetify` as a global plugin when mounting.

## Notes
- Assertions depend on markup details: the title is an `h3`, and the subtitle is a `p` with class `mt-1`. Changing these elements or classes in the component will break the tests.
- The `title-actions` test checks only that the slot content exists in the DOM, not where it sits relative to the heading.
- The "actions slot without a title" case is not tested.
