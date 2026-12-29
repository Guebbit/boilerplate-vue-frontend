---
source: src/ui/organisms/TranslationTabs.vue
source_sha256: baf629806f6093d0e4e911ba7a83755916b30d0bc602b0fc0f07a08b29a9eab7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T06:15:24.662116+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/TranslationTabs.vue

## Purpose
A presentational tab bar shared by every per-locale translation screen (the product create/edit forms and the generic entity-translations screen). It shows one tab per open locale, with the fallback locale first and not removable. It can show an error-count badge on each tab. It has an "add language" picker for active locales that aren't open yet, and one remove button that acts on the active tab. The caller owns the per-locale data and its ordering (see `useTranslationTabOrder`).

## Key elements
- **`TranslationTabLocale`** (exported interface): `tag`, `nativeName`, `direction` (`'ltr' | 'rtl'`), and optional `active`. `active: false` marks a draft language, which is saved but not shown to visitors. An absent `active` means live.
- **Props** (destructured reactively):
  - `locales`: every locale the caller may write into, including draft ones. This is what the picker chooses from.
  - `openTags`: the locales that currently have a tab, in display order.
  - `fallbackTag`: optional. The remove button is hidden when this is the active tab.
  - `errorCounts`: optional, defaults to `{}`. A positive count shows a badge on that tab.
- **`v-model`** (`activeTab`, required): the active tab tag, owned by the caller.
- **Emits**: `add(tag)` when a language is picked, and `remove(tag)` when the remove button is clicked.
- **`openLocales`** (computed): maps `openTags` to locale rows. If a tag isn't in `locales`, for example while `GET /locales` is still loading, it falls back to a row with the bare tag as its name and `ltr` direction.
- **`closedLocales`** (computed): locales without a tab, as `{ tag, title }` items for the select. Draft locales get the `translation-tabs.draft-title` label.
- **`activeLocale`** (computed): the active tab's row, used for the remove button's label and visibility, and for the draft hint.
- **`addSelection` / `handlePick`**: emit `add` for a non-null pick, then always reset the select to `null`, so it works as a one-shot action.
- **Template**:
  - A `v-tabs` bar, with each tab's name wrapped in `lang`/`dir` attributes.
  - A "draft" chip on draft tabs, and a draft hint paragraph when the active tab is a draft.
  - A `v-btn` with an X icon for removal.
  - A `v-select` with a Plus icon for adding a language. It only renders if `closedLocales` is non-empty.
- **Test hooks**: `data-test` attributes such as `translation-tabs`, `translation-tab-<tag>`, `translation-tab-remove` and `translation-tab-add`.

## Relationships
- Uses `useTouchFriendlySize` from `@/ui/composables/use-touch-friendly-size.ts` to size the remove button. It is 28 px with a mouse and 44 px below `sm`.
- Uses `vue-i18n` (`translation-tabs.*` keys), `lucide-vue-next` icons (`Plus`, `X`), and Vuetify components (`v-tabs`, `v-tab`, `v-badge`, `v-btn`, `v-select`).
- Callers must render the matching `v-tabs-window-item` panels. Each tab sets `id="translation-tab-<tag>"` and `aria-controls="translation-panel-<tag>"`. The caller adds `role="tabpanel"` and `aria-labelledby` on the panels.

## Notes
- The remove button sits outside `<v-tabs>` on purpose. A focusable control inside a `role="tab"` fails axe's `nested-interactive`. A sibling button inside the `tablist` fails `aria-required-children`. Placing it outside the bar avoids both.
- Callers should use `v-tabs-window`, not `v-window`. A plain window swipes between panels, so a horizontal drag in a text field would change the language.
- The remove button is not `x-small`. At about 20 px that would be below the WCAG 2.5.8 24 px minimum.
- The fallback locale's tab never offers removal, because sending `null` for that slot is a 422.
