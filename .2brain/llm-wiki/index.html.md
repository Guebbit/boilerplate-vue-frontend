---
source: index.html
source_sha256: 6b04ba2b0579543890e08c03a2143c4382e496655f4ec3bea4b32bd3d7cb1b1e
context_sha256: bc0c211a2fdf48b98f5270000d98a1a9709807656dcd27b46311a9eeb8a52c57
generated_at: 2026-12-14T09:24:02.403566+00:00
model: claude-code:claude-sonnet-5-5
---

# index.html

## Purpose
The HTML entry point of the Vue 3 single-page app. It sets up the document head (meta tags, favicons, theme colour, title), a static CSS-only loading splash inside `#app`, and the two scripts that start the app: the runtime `config.js` and the `src/main.ts` module.

## Key elements
- **`%APP_NAME%` / `%BASE_URL%` placeholders**: `%APP_NAME%` appears in the meta description and the default `<title>`. `%BASE_URL%` prefixes the `config.js` script URL. Both are substituted at build or serve time. This file doesn't show what does the substitution.
- **Favicon and manifest links**: apple-touch-icon, 32px and 16px PNG icons, `site.webmanifest`, a Safari mask-icon (`#ff9800`), `favicon.ico` and `browserconfig.xml`, all under `/favicon/`.
- **Two `theme-color` metas**: a light/dark pair keyed on `prefers-color-scheme`. They cover first paint and the `system` theme. `useThemeColorMeta` rewrites both once the app is up.
- **`<title>`**: the pre-boot default. The router replaces it on every navigation with `<page> — <app name>`.
- **Inline `<style>` block**:
  - Declares the CSS layer order `vuetify-core, vuetify-components, vuetify-overrides, vuetify-utilities, theme, base, components, utilities, vuetify-final`.
  - Defines the `.app-splash` and `.app-splash__spinner` styles, with a dark variant and a `prefers-reduced-motion` fallback that disables the spin.
  - Defines the `app-splash-spin` keyframes.
- **`<noscript>` message**: tells users to enable JavaScript.
- **`<div id="app">`**: contains the splash (`role="status"`, `aria-label="Loading"`). Vue replaces this content when it mounts.
- **`<script src="%BASE_URL%config.js">`**: classic script that loads runtime config. It must load before the app bundle.
- **`<script type="module" src="/src/main.ts">`**: the app bundle entry.

## Relationships
- **`src/main.ts`**: loaded as the module entry. It mounts the Vue app onto `#app`, replacing the splash.
- **`docker-compose.production.yml`**: this file does not reference it. The comments say the runtime config script is written fresh at every container start, so the production container setup is where that script comes from.

## Notes
- The inline `@layer` order must stay identical to the one that opens the app's main stylesheet. A layer's position is fixed by the first rule that names it, and a component's chunk CSS can load before the main stylesheet. If the orders differ, Vuetify's reset can outrank its components (for example, a small button rendered at 16px).
- The splash uses plain CSS only, because Vuetify and Tailwind are still loading. Its hard-coded colours must be kept in sync with the theme's `background` and `on-background` manually.
- `config.js` is absent in dev, unit tests and `vite preview`. The request falls back to this page, which causes one harmless console error.
- `config.js` uses the `%BASE_URL%` placeholder rather than a relative path. A relative `./config.js` would resolve to `/en/products/config.js` on a cold deep link.
