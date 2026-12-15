---
source: index.html
source_sha256: 6b04ba2b0579543890e08c03a2143c4382e496655f4ec3bea4b32bd3d7cb1b1e
context_sha256: 0e9243f518a8144e774dedfea7216cb58aa0945e1ef5ce58bb346a95b6e59c91
generated_at: 2026-12-15T05:12:52.100828+00:00
model: claude-code:claude-sonnet-5-5
---

# index.html

## Purpose
Vite HTML entry point for the Vue 3 app. It sets up page metadata, favicons and theme colours. It also provides a dependency-free loading splash inside `#app`, and loads the runtime config script and the app bundle.

## Key elements
- **Meta and head tags:** `%APP_NAME%` is a placeholder used in the description and `<title>`. The router replaces the title on every navigation. Favicon, manifest, mask-icon and MS tile links all point at `/favicon/`.
- **`theme-color` metas:** One for light and one for dark, chosen by `prefers-color-scheme`. They cover first paint and the `system` theme. `useThemeColorMeta` rewrites them once the app is running.
- **Inline `@layer` declaration:** Declares the cascade order `vuetify-core, vuetify-components, vuetify-overrides, vuetify-utilities, theme, base, components, utilities, vuetify-final`. It must match the one at the top of `src/styles/main.css`.
- **Splash (`.app-splash` and `.app-splash__spinner`):** Plain CSS spinner inside `<div id="app">`, with `role="status"` and `aria-label="Loading"`. Vue replaces it on mount. It has light and dark colours and disables the animation under `prefers-reduced-motion`.
- **`<noscript>` message:** Tells the user to enable JavaScript.
- **`<script src="%BASE_URL%config.js">`:** Runtime config, loaded before the app bundle.
- **`<script type="module" src="/src/main.ts">`:** The app entry point.

## Relationships
- **`docker-compose.production.yml`:** This file does not reference it directly, and the compose file's content is not shown here. The comments in this file describe behavior that happens at container start. This page is therefore presumably the one served by the production container that the compose file defines.

## Notes
- **`config.js` outside Docker:** It is absent in dev, unit tests and `vite preview`. The request falls back to this page, which causes one harmless console error. `src/infrastructure/runtime-config.ts` reads `import.meta.env` instead.
- **`%BASE_URL%` for `config.js`:** The path is anchored to the app base on purpose. A relative `./config.js` would resolve wrongly on a cold deep link such as `/en/products/`.
- **Duplicated `@layer` order:** The order is stated inline because the first rule to name a layer fixes its position, and a component's chunk CSS may load before `main.css`. Without it, Vuetify's reset could outrank its components. Keep the two declarations identical.
- **Splash colours:** They are hard-coded and mirror the theme's `background` and `on-background` in `src/ui/vuetify/theme.ts`. They do not follow a forced theme, only `prefers-color-scheme`.
