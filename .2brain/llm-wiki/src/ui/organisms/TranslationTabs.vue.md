---
source: src/ui/organisms/TranslationTabs.vue
source_sha256: 6a1ec42bf3867737d861aae68951d4cd4a74f07be5fbb83e5f9d28df5c009e39
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:33:43.137695+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/TranslationTabs.vue

## Purpose
The shared per-locale tab bar used by the product create/edit forms and the generic entity-translations screen. It shows one tab per open locale, an optional error badge per tab, an "add language" picker for locales not yet open, and a single remove button that acts on the active tab. It is purely presentational. The caller owns the per-locale data and its ordering (see `useTranslationTabOrder`).

## Key elements
- **`TranslationTabLocale`** (exported interface): `tag`, `nativeName`, `direction` (`'ltr' | 'rtl'`) and optional `active`. `active: false` marks a draft language, and an absent value means live.
- **Props**:
  - `locales`: every locale the caller may write into. It is the source for the add picker.
  - `openTags`: the locales that have a tab, in display order. The fallback is expected first.
  - `fallbackTag`: optional. The remove button is hidden while this tab is active.
  - `errorCounts`: optional, defaults to `{}`. A positive count shows a badge on that tab.
- **`v-model`** (`activeTab`, required, `string | undefined`): the active tab, owned by the caller.
- **Emits**:
  - `add(tag)`: a language was picked.
  - `remove(tag)`: the remove button was clicked for the active tab.
- **`openLocales`** (computed): resolves each open tag to its locale row. If the locale isn't in `locales` (for example, the manifest hasn't loaded), it falls back to a bare row with the tag as `nativeName` and `ltr` direction.
- **`closedLocales`** (computed): locales with no open tab, as `{tag, title}` items. Draft locales get the `translation-tabs.draft-title` label.
- **`activeLocale`** (computed): the active tab's row. It drives the remove button's label and visibility and the draft hint.
- **`handlePick`**: emits `add` for a non-null pick, then resets the select's model to `null`, so the select acts as a one-shot action.
- **Template**:
  - `v-tabs` holds one `v-tab` per open locale. Each tab wraps the name in a `v-badge` with an i18n error-count label, uses `dir` from the locale, and shows a "draft" chip for inactive locales.
  - A draft hint paragraph appears when the active locale is a draft.
  - The remove `v-btn` is an icon button, sized by `useTouchFriendlySize`.
  - The `v-select` add picker only renders when `closedLocales` is non-empty.

## Relationships
This file has no graph neighbors. It is self-contained apart from external libraries:
- Uses `useI18n` from `vue-i18n` for all labels (`translation-tabs.*` keys).
- Uses `Plus` and `X` icons from `lucide-vue-next`.
- Uses Vuetify components (`v-tabs`, `v-tab`, `v-badge`, `v-btn`, `v-select`).
- Callers are expected to render `v-tabs-window-item` panels that match each tab's `id` and `aria-controls`. The component itself does not render them. The module doc names `useTranslationTabOrder` as the caller-side ordering helper.

## Notes
- **Remove button placement:** it sits outside `<v-tabs>` on purpose. A focusable control inside a `role="tab"` fails axe's `nested-interactive`. A sibling button inside the tablist fails `aria-required-children`. Neither shape with the button inside the bar satisfies both rules.
- **ARIA wiring:** each tab gets `id="translation-tab-{tag}"` and `aria-controls="translation-panel-{tag}"`. The caller must add `role="tabpanel"` and `aria-labelledby` on the matching panel.
- **Panels:** they should be a `v-tabs-window`, not a plain `v-window`. A plain window swipes between panels, so a horizontal drag in a text field changed the language.
- **Fallback locale:** its tab can't be removed. Setting that slot to `null` is a 422, so the UI never offers the action.
- **Remove button size:** it is 28 px with a mouse and 44 px below `sm`, via `useTouchFriendlySize`. It avoids `x-small` because at about 20 px that is under the WCAG 2.5.8 24 px minimum.
- **Test hooks:** `data-test` attributes include `translation-tabs`, `translation-tab-{tag}`, `translation-tab-error-badge`, `translation-tab-draft-{tag}`, `translation-draft-hint`, `translation-tab-remove` and `translation-tab-add`.
