---
source: tests/unit/ui/card-detail.spec.ts
source_sha256: c30270c953cab16a18a507bf7a76eac97de8acc3bebb806d84e23e1c4fac891f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-25T00:01:08.088077+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/card-detail.spec.ts

## Purpose
Vitest unit tests for `CardDetail.vue` (the detail-page card shell, imported via the `@/ui/organisms/CardDetail.vue` alias). The only logic under test is the heading: it renders when a `title` is given, and not at all otherwise, so a card used as a bare shell stays bare.

## Key elements
- `mountCard(props, slots)` — helper that mounts `CardDetail` with the Vuetify plugin and a default slot containing `<p data-test="body">body</p>`. Extra slots override or add to the default.
- `describe('CardDetail heading')` with three tests:
  - **No title:** no `h3` is rendered, but the default-slot body still renders.
  - **Title and subtitle:** the `h3` shows the title. The subtitle is a `p.mt-1`, and it renders only when `subtitle` is given.
  - **`title-actions` slot:** content in this slot renders when a title is present.

## Relationships
- Tests the `CardDetail` component, imported through the `@/ui/organisms/CardDetail.vue` alias.
- Installs the `vuetify` instance from the `@/ui/vuetify` alias as a global plugin when mounting.
- Uses `mount` from `@vue/test-utils` and `describe`/`it`/`expect` from `vitest`.

## Notes
- Assertions depend on markup details: the `h3` tag and the `p.mt-1` class for the subtitle. Changing either in the component breaks the tests.
- The `title-actions` test only passes `title` and checks the slot is present. It doesn't test the slot without a title.
