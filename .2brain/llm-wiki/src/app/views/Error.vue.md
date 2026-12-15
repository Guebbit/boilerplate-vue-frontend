---
source: src/app/views/Error.vue
source_sha256: eafc6e2021a392da35362ca81a1855367acc338180db6c77a08e8a637653727a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:53:51.532772+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/views/Error.vue

## Purpose
Generic error page view. It shows the status and message that the router redirected with, translated through i18n, and gives the user a button back to the Home route.

## Key elements
- **Default export `{ name: 'ErrorPage' }`** (separate `<script>` block): gives the SFC a stable component name for devtools and `<KeepAlive>`, since `<script setup>` can't declare one.
- **Props** (`status?`, `message?`): `status` is shown in the page title. `message` defaults to `''` and should be a known i18n key (`error-page.*` / `navigation.*`).
- **`normalizedMessage`** (computed): returns `t(message)` if `isKnownErrorMessage(message)` is true. Otherwise it returns `t(GENERIC_ERROR_KEY)`.
- **Template**:
  - `PageHeader` with an `<h1>` of `error-page.page-title` followed by the status.
  - A Vuetify `v-empty-state` titled with `normalizedMessage`, with a `SearchX` icon in the `media` slot.
  - A `v-btn` in the `actions` slot that links to the `Home` route through `routerLinkI18n({ name: 'Home' })`, labelled with `navigation.label-home`.

## Relationships
This file has no graph neighbors. It uses `PageHeader`, `routerLinkI18n`, `GENERIC_ERROR_KEY`, `isKnownErrorMessage`, `useI18n` from `vue-i18n`, and `SearchX` from `lucide-vue-next` as imports, but none of these are linked to it in the dependency graph.

## Notes
- The view checks the message itself, so a hand-typed URL can't display arbitrary text. Unknown messages fall back to the generic copy.
- Comments in the file say the router's `onError` handler already maps unknown errors to `GENERIC_ERROR_KEY`, and that the route's `meta.customHero` stops the layout from rendering its own hero.
- The Home label is lowercase in the dictionary, so the button text uses the `capitalize` class.
