---
source: src/ui/organisms/TranslationTabs.vue
source_sha256: 6a1ec42bf3867737d861aae68951d4cd4a74f07be5fbb83e5f9d28df5c009e39
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:36:04.921170+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/TranslationTabs.vue

## Purpose
A presentational tab bar shared by every per-locale translation screen (product create/edit forms and the generic entity-translations screen). It shows one tab per open locale, an optional error badge per tab, a single remove button for the active tab, and an "add language" picker for locales not yet open. The caller owns the actual per-locale data and its ordering (see `useTranslationTabOrder`).

## Key elements
- **`TranslationTabLocale`** (exported interface): `tag`, `nativeName`, `direction` (`'ltr' | 'rtl'`), and optional `active`. `active: false` marks a draft language, meaning its text is saved but not shown to visitors until the language is switched on. Absent means live.
- **Props**:
  - `locales`: every locale the caller may write into.
  - `openTags`: locales that currently have a tab, in display order.
  - `fallbackTag`: the deployment's fallback locale.
  - `errorCounts`: per-locale error counts, defaulting to `{}`.
- **`v-model`** (`activeTab`, required, `string | undefined`): the active tab, owned by the caller.
- **Emits**: `add(tag)` when a language is picked, and `remove(tag)` when the remove button is clicked.
- **`openLocales`** (computed): maps `openTags` to locale rows. It falls back to `{ tag, nativeName: tag, direction: 'ltr' }` when the locale manifest hasn't loaded yet, so the bar is never blank.
- **`closedLocales`** (computed): locales not in `openTags`, as `{ tag, title }`. Draft locales get the `translation-tabs.draft-title` label.
- **`activeLocale`** (computed): the active tab's row, used for the remove button's label and visibility.
- **`handlePick`**: emits `add` for a non-null pick, then resets `addSelection` to `null` so the select acts as a one-shot action.
- **Template**:
  - Each `v-tab` has `id="translation-tab-{tag}"` and `aria-controls="translation-panel-{tag}"`.
  - A `v-badge` shows the error count.
  - A "draft" chip appears on draft tabs.
  - A draft hint paragraph appears when the active locale is a draft.
  - The remove `v-btn` and the "add language" `v-select` sit beside the tabs.
  - Text comes from i18n keys under `translation-tabs.*`.

## Relationships
- This file has no graph neighbors; it does not interact with any other tracked files through the dependency graph.
- The caller supplies the `v-tabs-window-item` panels, with `role="tabpanel"` and `aria-labelledby`. It also handles `add`/`remove` and keeps the per-locale data and ordering.

## Notes
- **Remove button placement:** it sits outside `<v-tabs>` on purpose. A focusable control inside `role="tab"` fails axe's `nested-interactive`. A sibling button inside `role="tablist"` fails `aria-required-children`. Placing it outside satisfies both.
- **One remove button:** it acts on whichever tab is active. It is hidden when the active tab is `fallbackTag`, because `null` on that slot would be a 422. It is also hidden while there is no active locale.
- **Panels:** use `v-tabs-window`, not `v-window`, because a plain window swipes between panels and a horizontal drag in a text field changed language.
- **Badge:** it shows only for a positive error count. The `data-test` attribute `translation-tab-error-badge` is set only in that case.
- **Fallback ordering:** the fallback locale is expected first in `openTags`, but this component does not enforce it.
- **Add picker:** it is hidden when every locale is already open.
- **Remove button size:** 28 px with a mouse, 44 px below `sm` (via `useTouchFriendlySize`), to stay above the WCAG 2.5.8 24 px floor.
