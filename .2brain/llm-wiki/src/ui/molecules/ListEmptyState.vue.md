---
source: src/ui/molecules/ListEmptyState.vue
source_sha256: 599c174556163425e6fd5e860bd03b6266fae3aee1ad96bf882cd4eb299b37a5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:32:52.361446+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/ListEmptyState.vue

## Purpose
A shared empty state for lists with no rows. It renders a title, a 64px secondary-coloured icon and an optional `#actions` slot. It owns the icon's styling, so individual lists don't repeat it.

## Key elements
- **Props**
  - `title: string`: the headline, already translated.
  - `icon: Component`: an icon component, expected to be a `lucide-vue-next` import. It is drawn decoratively above the title.
- **Slot `actions`** (optional): buttons shown under the title. It is only rendered when the slot is provided.
- **Template**: wraps Vuetify's `<v-empty-state>`.
  - `title` is passed through.
  - The `#media` slot renders the icon via `<component :is="icon">` at `:size="64"`, with class `text-secondary` and `aria-hidden="true"`.
  - The `#actions` slot is conditional on `$slots.actions`.

## Relationships
No graph neighbors. It depends only on Vue's `Component` type and the global `v-empty-state` Vuetify component.

## Notes
- Attributes not declared as props (e.g. `text`, `data-test`) fall through to the root `v-empty-state`.
- The title is not translated here, so callers must pass translated text.
- The icon is hidden from assistive tech (`aria-hidden`), so the title must carry the meaning.
