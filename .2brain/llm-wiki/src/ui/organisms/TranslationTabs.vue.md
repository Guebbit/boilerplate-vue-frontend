---
source: src/ui/organisms/TranslationTabs.vue
source_sha256: baf629806f6093d0e4e911ba7a83755916b30d0bc602b0fc0f07a08b29a9eab7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:13:58.271657+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/TranslationTabs.vue

## Purpose
The shared per-locale tab bar for translation screens (product create/edit forms and the generic entity-translations screen). It renders one tab per open locale, an optional error badge per tab, a single remove button for the active tab, and an "add language" picker for locales not yet open. It is purely presentational: the caller owns the per-locale data and its ordering (see `useTranslationTabOrder`).

## Key elements
- **`TranslationTabLocale`** (exported interface): the fields the component reads from a language: `tag`, `nativeName`, `direction` (`'ltr'`/`'rtl'`) and optional `active`. `active: false` marks a draft language, which is saved but not shown to visitors. Absent means live.
- **Props**:
  - `locales`: every locale the caller may write into.
  - `openTags`: tags that currently have a tab, in display order, with the fallback expected first.
  - `fallbackTag`: the deployment's fallback locale.
  - `errorCounts`: per-locale error counts, default `{}`.
- **`v-model`** (`activeTab`, required): the active tab tag, owned by the caller.
- **Emits**: `add(tag)` when a language is picked, and `remove(tag)` when the remove button is clicked.
- **`openLocales`** (computed): resolves each open tag to its locale row. If the locale isn't in `locales` yet, it falls back to `{ tag, nativeName: tag, direction: 'ltr' }`, so the bar never renders blank while `GET /locales` is loading.
- **`closedLocales`** (computed): locales without a tab, formatted as select items. Draft ones use the `translation-tabs.draft-title` label.
- **`activeLocale`** (computed): the active tab's row, used for the remove button and the draft hint.
- **`addSelection` / `handlePick`**: `handlePick` emits `add` for a non-null pick, then resets the select to `null`, so it acts as a one-shot action.
- **`removeSize`**: from `useTouchFriendlySize()`.

Template pieces:
- `v-tabs` with a `v-tab` per open locale. Each tab has a `v-badge` showing the error count, a `lang`/`dir`-tagged label, and a "draft" chip for inactive locales.
- A draft hint paragraph, shown when the active locale is a draft.
- A remove `v-btn` with an `X` icon.
- A `v-select` with a `Plus` icon, shown only when closed locales exist.

## Relationships
- Imports `useTouchFriendlySize` from `@/ui/composables/use-touch-friendly-size.ts` to size the remove button.
- Uses `vue-i18n` (`translation-tabs.*` keys) and the `lucide-vue-next` icons `Plus` and `X`.
- The caller is expected to supply the matching `v-tabs-window-item` panels and complete them with `role="tabpanel"` and `aria-labelledby`.

## Notes
- The remove button sits **outside** `<v-tabs>` on purpose. Inside a `role="tab"` it trips axe's `nested-interactive`. As a sibling inside the `tablist` it trips `aria-required-children`. No arrangement inside the tab bar satisfies both.
- Each tab has `id="translation-tab-{tag}"` and `aria-controls="translation-panel-{tag}"`. Panels must use matching ids and be a `v-tabs-window`, not a `v-window`. A plain window swipes between panels, so a horizontal drag in a text field changed the language.
- The remove button is hidden when the active tab is the fallback locale, because sending `null` for that slot is a 422.
- `removeSize` avoids `x-small`, because at about 20 px it would fall under the WCAG 2.5.8 24 px minimum. It is 28 px with a mouse and 44 px below `sm`.
- `errorCounts` is optional. Callers without per-tab validation can omit it.
- `data-test` hooks include `translation-tabs`, `translation-tab-{tag}`, `translation-tab-error-badge`, `translation-tab-draft-{tag}`, `translation-draft-hint`, `translation-tab-remove` and `translation-tab-add`.
