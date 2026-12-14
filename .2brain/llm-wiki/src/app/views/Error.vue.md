---
source: src/app/views/Error.vue
source_sha256: eafc6e2021a392da35362ca81a1855367acc338180db6c77a08e8a637653727a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:05:57.430259+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/views/Error.vue

## Purpose
Generic error page view. It shows the status and message the router redirected with, translating the message through i18n. It also offers a button back to the Home route.

## Key elements
- **Named script block** (`name: 'ErrorPage'`): gives the SFC a stable component name for devtools and `<KeepAlive>`. `<script setup>` cannot declare a name itself.
- **Props** (`status?`, `message?`): `status` is shown in the title. `message` defaults to `''` and is expected to be an i18n key (`error-page.*` / `navigation.*`).
- **`normalizedMessage`** (computed): translates `message` if `isKnownErrorMessage(message)` is true. Otherwise it translates `GENERIC_ERROR_KEY`, so raw text is never displayed.
- **Template**: a `<PageHeader>` with an `<h1>` of `t('error-page.page-title')` followed by `status`. Below it is a Vuetify `<v-empty-state>` with the normalized message as its title, a `SearchX` icon, and a primary `<v-btn>` to `routerLinkI18n({ name: 'Home' })`. The button label is `t('navigation.label-home')`, styled with `capitalize`.

## Relationships
This file has no tracked graph neighbors. It uses `PageHeader`, `error-messages` helpers, `routerLinkI18n`, `vue-i18n` and `lucide-vue-next` only as imports, as described above.

## Notes
- The known-key check in this view is a second line of defence. It covers hand-typed URLs that pass an arbitrary `message`, in addition to normalization done elsewhere by the router.
- The Home button label is lowercase in the dictionary, so the `capitalize` class is applied locally.
- A comment in the template says the route's `meta.customHero` tells the layout to render no hero of its own, because this page supplies its own header.
