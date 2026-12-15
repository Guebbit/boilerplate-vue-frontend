---
source: src/ui/molecules/ListEmptyState.vue
source_sha256: 599c174556163425e6fd5e860bd03b6266fae3aee1ad96bf882cd4eb299b37a5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:30:14.314268+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/ListEmptyState.vue

## Purpose
A shared empty state for lists with no rows. It shows a title, a 64px secondary-coloured icon and an optional `#actions` slot. The component owns the icon's look, so individual lists don't repeat it. It wraps Vuetify's `v-empty-state`.

## Key elements
- **Props**
  - `title: string`: the headline, already translated.
  - `icon: Component`: an icon component (a `lucide-vue-next` import), drawn decoratively above the title.
- **Slot `actions`** (optional): buttons shown under the title.
- **Template**: a `v-empty-state` with `:title="title"`.
  - The icon renders through the `#media` slot at `:size="64"` with class `text-secondary` and `aria-hidden="true"`.
  - The `#actions` slot is passed through only when the parent supplies `actions` (`v-if="$slots.actions"`).

## Relationships
No graph neighbors. It is a self-contained molecule that depends only on Vue's `Component` type and the globally available Vuetify `v-empty-state`. Parent lists supply the title, icon and optional actions.

## Notes
- Other attributes, such as `text` and `data-test`, fall through to the underlying `v-empty-state`. They aren't declared as props.
- The icon is `aria-hidden`, so the title is the only accessible text.
- Omit the `actions` slot when there is nothing to do. The actions area then isn't rendered.
