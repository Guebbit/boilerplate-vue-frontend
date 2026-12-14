---
source: src/App.vue
source_sha256: 522d351f8c1d13673caae25a1a69a7808447c7d4d0ad493e9991135b5d0cf65c
context_sha256: abb71054f434ec63e243114daee6daa2fe451a54f857dc281506d4611d1ec689
generated_at: 2026-12-14T08:00:28.217024+00:00
model: claude-code:claude-sonnet-5-5
---

# src/App.vue

## Purpose
Root Vue component of the application. It is deliberately almost empty: it renders the current route and an accessible route announcer, and applies one app-wide composable that syncs the browser's theme colour.

## Key elements
- `<RouterView />`: renders the page matched by the current route.
- Route announcer `<p>`: a visually hidden (`sr-only`) live region (`role="status"`, `aria-live="polite"`, `aria-atomic="true"`, `data-test="route-announcer"`). It displays `routeAnnouncement`, imported from `src/app/router/announcer.ts`, so screen readers announce the new page after each navigation.
- `useThemeColorMeta()`: composable from `src/ui/composables/use-theme-color-meta.ts`, called once in `<script setup>`. It keeps the browser address-bar colour in step with the theme.

## Relationships
- `src/main.ts`: installs everything the app needs (pinia, the router, i18n, vuetify), per the file's own comments. `App.vue` is the component mounted there and relies on that setup, for example for `RouterView`.

## Notes
- Keep domain-specific state and logic out of this file. It is the first file every derived project opens, and state placed here outlives the folder it came from.
- The announcer sits outside every layout on purpose. It must exist before the first page mounts and survive swaps between pages, because a live region that is re-created with the page is never announced.
- Per the file's comments, the router writes the new page's title into the announcer after each navigation.
- Tests can locate the announcer through `data-test="route-announcer"`.
