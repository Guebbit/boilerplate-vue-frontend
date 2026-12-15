---
source: src/ui/molecules/ListSearchActions.vue
source_sha256: 0f6fa9f0c4bbd55faf2bcf2550ce34c2ad15581e37bae9c78db27a9f197e796d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:30:26.885811+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/ListSearchActions.vue

## Purpose
The button row that closes every admin list's filter form. It renders a Search submit button and a Reset button, and a default slot lets each page add extra controls after them, such as a spacer and a Create link, or an Export. It submits the enclosing `<form>` and doesn't emit a search event. The form's own `@submit.prevent` is therefore the only place a search starts.

## Key elements
- **Props**
  - `loading?: boolean` — a search is in flight. Search shows its spinner and Reset is disabled. If absent, both buttons stay live while the list loads.
  - `hookPrefix?: string` — namespaces the two test hooks.
- **Emit `reset`** — fired when the Reset button is clicked.
- **`hook(name)`** — returns `${hookPrefix}-${name}` when a prefix is set, otherwise the bare name.
- **Search button** — a `v-btn` with `type="submit"`, a lucide `Search` icon, the `generic.search` label and `data-test` of `hook('search-submit')`.
- **Reset button** — a tonal `v-btn` with the `generic.reset` label and `data-test` of `hook('search-reset')`. It emits `reset` on click.
- **Default `<slot />`** — rendered after the two buttons.

The wrapper is a `div` with the classes `mt-4 flex flex-wrap items-center gap-2`.

## Relationships
No dependency-graph neighbors. It uses `vue-i18n` for the two labels, `lucide-vue-next` for the icon and the global `v-btn` component. It expects to be placed inside a parent `<form>`.

## Notes
- With no `hookPrefix`, the test hooks are `search-submit` and `search-reset`. Pages with two rows, such as tabbed lists, must pass distinct prefixes to keep them apart.
- Reset only emits `reset`. The parent decides how to clear the filters.
- The Search button's `loading` state is a `v-btn` prop. Only Reset is explicitly disabled while loading.
