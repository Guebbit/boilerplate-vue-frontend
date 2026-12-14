---
source: index.html
generated_at: 2026-12-14T07:36:14.071089+00:00
model: claude-code:claude-sonnet-5-5
---

# index.html

## Purpose
The HTML entry point of the Vue 3 boilerplate app (accounts, notes, languages). It declares the page metadata and favicons, and defines the layer order for Vuetify and Tailwind CSS. It also supplies a static loading splash inside `#app` that shows until Vue mounts, then loads the runtime config script and the app bundle.

## Key elements
- **Placeholders**: `%APP_NAME%` appears in the meta description and `<title>`. `%BASE_URL%` prefixes the `config.js` script URL. Both are substituted at build or serve time.
- **Favicon and manifest links**: apple-touch-icon, PNG and ICO icons, `site.webmanifest`, a Safari mask-icon and `browserconfig.xml`, all under `/favicon/`.
- **`theme-color` meta pair**: light (`#ffffff`) and dark (`#171b23`) variants selected by media query. They cover first paint and the `system` theme. Per the comment, `useThemeColorMeta` rewrites both once the app is running.
- **`<title>`**: a pre-boot default. The router replaces it on each navigation with `<page> — <app name>`.
- **Inline `<style>`**:
  - An `@layer` order statement: `vuetify-core, vuetify-components, vuetify-overrides, vuetify-utilities, theme, base, components, utilities, vuetify-final`.
  - Plain-CSS `.app-splash` and `.app-splash__spinner` styles, with a dark-mode variant and a `prefers-reduced-motion` fallback.
  - The `app-splash-spin` keyframes.
- **`<noscript>`**: a message asking the user to enable JavaScript.
- **`#app`**: the Vue mount point. It contains the splash (`role="status"`, `aria-label="Loading"`) that Vue's mount replaces.
- **Scripts**:
  - `<script src="%BASE_URL%config.js">` is a classic script and loads first.
  - `<script type="module" src="/src/main.ts">` is the app entry (`src/main.ts`).

## Relationships
- **`docker-compose.production.yml`**: the HTML comment says the runtime config script is written fresh at every container start. That makes this page depend on the containerised production deployment for that file. The compose file itself is not shown here, so the exact wiring is not visible from this page.

## Notes
- The `@layer` statement here must stay identical to the one in `src/styles/main.css`. A layer's place is fixed by the first rule that names it, and a chunk's CSS can load before `main.css`. If the two differ, Vuetify's reset could outrank its components (for example, a small button rendered at 16px).
- `config.js` is absent in dev, unit tests and `vite preview`. The request falls back to this page, which produces one harmless console error. In those cases the app reads `import.meta.env` instead.
- `config.js` must load before the app bundle.
- `%BASE_URL%` is used instead of `./config.js` because a relative path would resolve to something like `/en/products/config.js` on a cold deep link.
- The splash uses no framework CSS because Vuetify and Tailwind are still loading at that point. Its colours are hard-coded, with a comment noting they match the theme's `background` and `on-background`.
