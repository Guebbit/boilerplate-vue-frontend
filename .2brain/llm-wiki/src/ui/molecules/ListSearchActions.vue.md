---
source: src/ui/molecules/ListSearchActions.vue
source_sha256: 0f6fa9f0c4bbd55faf2bcf2550ce34c2ad15581e37bae9c78db27a9f197e796d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:33:08.166843+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/ListSearchActions.vue

## Purpose
The button row that closes every admin list's filter form. It renders a Search submit button and a Reset button, plus a default slot for page-specific additions after them, such as a spacer and a Create link, or an Export. It submits the enclosing `<form>` and does not emit a search event, so the form's own `@submit.prevent` remains the one place a search starts.

## Key elements
- **`loading` prop (optional boolean):** a search is in flight. The Search button shows its spinner and Reset is disabled. Lists that keep both buttons live while loading leave it unset.
- **`hookPrefix` prop (optional string):** namespaces the two `data-test` hooks. Unset, they are `search-submit` and `search-reset`. Set, they become `<hookPrefix>-search-submit` and `<hookPrefix>-search-reset`.
- **`reset` event:** emitted when the Reset button is clicked. The parent decides how to clear its filters.
- **`hook(name)`:** local helper that builds the prefixed test hook.
- **Default slot:** rendered after the two buttons inside the same flex row.
- **Template:** a wrapping flex row (`mt-4 flex flex-wrap items-center gap-2`) containing:
  - a primary `v-btn` with `type="submit"` and a lucide `Search` icon, labelled via the `generic.search` translation key;
  - a tonal `v-btn` labelled via the `generic.reset` translation key.

## Relationships
The dependency graph lists no neighbors. The file imports `useI18n` from `vue-i18n` for its button labels and the `Search` icon from `lucide-vue-next`. The buttons are Vuetify `v-btn` components. It is meant to sit inside a parent list's filter `<form>`, which handles the submit.

## Notes
- The Search button only submits. Anything that should happen on search must be wired through the parent form's submit handler.
- Tabbed lists with two rows on one page need distinct `hookPrefix` values to keep their test hooks unique.
