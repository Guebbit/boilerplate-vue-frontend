---
source: tests/unit/ui/card-detail.spec.ts
source_sha256: c30270c953cab16a18a507bf7a76eac97de8acc3bebb806d84e23e1c4fac891f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:40:13.656464+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/card-detail.spec.ts

## Purpose
Vitest unit tests for `CardDetail.vue`, the detail-page card shell. The only logic under test is the heading: it renders when a `title` is given (with an optional subtitle and an actions slot beside it) and is absent otherwise, so a card used as a bare shell stays bare.

## Key elements
- `mountCard(props, slots)`: test helper that mounts `CardDetail` with the Vuetify plugin. It always supplies a default slot containing `<p data-test="body">body</p>`, and the `slots` argument can add or override slots.
- `describe('CardDetail heading')` contains three tests:
  - **No title:** no `h3` is rendered, but the default slot body is still rendered.
  - **Title and subtitle:** `h3` shows the title. The subtitle (`p.mt-1`) appears only when `subtitle` is given.
  - **`title-actions` slot:** content passed to this slot (a `[data-test=act]` button) is rendered when a title is present.

## Relationships
This file has no dependency-graph neighbors. It imports `CardDetail` (the component under test) and the shared Vuetify instance, which it installs as a global plugin when mounting. It also uses `mount` from `@vue/test-utils` and `describe`/`it`/`expect` from `vitest`.

## Notes
- Assertions rely on markup selectors: `h3` for the title, `p.mt-1` for the subtitle, and `data-test` attributes for slot content. Changing the heading tag or spacing class in `CardDetail.vue` will break these tests.
- The `title-actions` test only covers the case where a title is also set. Rendering of that slot without a title is not tested.
