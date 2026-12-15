---
source: src/App.vue
source_sha256: 522d351f8c1d13673caae25a1a69a7808447c7d4d0ad493e9991135b5d0cf65c
context_sha256: abb71054f434ec63e243114daee6daa2fe451a54f857dc281506d4611d1ec689
generated_at: 2026-12-14T09:48:18.650959+00:00
model: claude-code:claude-sonnet-5-5
---

# src/App.vue

## Purpose
The root Vue component and deliberately near-empty composition root. It renders the current route and a screen-reader live region that announces page changes, and it applies the app-wide theme-colour behaviour. Everything else the app needs is installed in `src/main.ts` or contributed by modules through `src/kernel/registry.ts`.

## Key elements
- `<RouterView />`: renders the active route's page or layout.
- Route announcer `<p>`: a visually hidden (`sr-only`) element with `role="status"`, `aria-live="polite"`, `aria-atomic="true"` and `data-test="route-announcer"`. It displays `routeAnnouncement`, imported from `src/app/router/announcer.ts`.
- `useThemeColorMeta()`: called once in `<script setup>`. It keeps the browser's address-bar colour in step with the theme.

## Relationships
- `src/main.ts`: sets up pinia, the router, i18n and vuetify, per the file's own comments. `App.vue` is the component that setup mounts and relies on that setup. It does not install any of those itself.

## Notes
- Keep domain-specific state and logic out of this file. Derived projects open it first, and state placed here outlives the folder it came from.
- The announcer sits outside every layout so it exists before the first page mounts and survives swaps between pages. A region re-created with the page would not be announced.
- The router writes the new page's title into `routeAnnouncement` after each navigation.
- Tests can target the announcer through `data-test="route-announcer"`.
