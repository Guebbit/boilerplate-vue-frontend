---
source: index.html
source_sha256: 6b04ba2b0579543890e08c03a2143c4382e496655f4ec3bea4b32bd3d7cb1b1e
context_sha256: abed6f371ff5dc25f1178a8ee2f61f1ac060f02993d46458cb0c76509f110804
generated_at: 2026-12-24T23:13:13.621702+00:00
model: claude-code:claude-sonnet-5-5
---

# index.html

## Purpose
The Vite HTML entry point for a Vue 3 application boilerplate (accounts, notes, languages). It supplies the document shell, favicon and theme-color metadata, and a static CSS-only loading splash that shows until Vue mounts. It also loads the runtime config script and the app bundle.

## Key elements
- **`%APP_NAME%` / `%BASE_URL%` placeholders**: `%APP_NAME%` appears in the meta description and the default `<title>`. `%BASE_URL%` prefixes the config script URL.
- **Favicon and manifest links**: apple-touch-icon, 16px and 32px PNGs, web manifest, Safari mask-icon (`#ff9800`), `favicon.ico`, and MS tile/browserconfig, all under `/favicon/`.
- **`theme-color` meta pair**: light (`#ffffff`) and dark (`#171b23`) variants selected by `prefers-color-scheme`. They cover first paint and the `system` theme. `useThemeColorMeta` rewrites them once the app is up.
- **`<title>`**: a pre-boot default. The router replaces it on every navigation with `<page> — <app name>`.
- **Inline `<style>` block**:
  - Declares the CSS `@layer` order: `vuetify-core, vuetify-components, vuetify-overrides, vuetify-utilities, theme, base, components, utilities, vuetify-final`.
  - Defines the `.app-splash` and `.app-splash__spinner` styles, with a dark-mode variant, a spin animation, and `prefers-reduced-motion` disabling the animation.
- **`<noscript>` message**: tells the user JavaScript is required.
- **`#app` mount point**: contains the splash (`role="status"`, `aria-label="Loading"`). Vue replaces its content on mount.
- **`<script src="%BASE_URL%config.js">`**: the runtime config, loaded before the app bundle.
- **`<script type="module" src="/src/main.ts">`**: the application entry.

## Relationships
- **`docs/operate/environment.md`**: the related operations doc. This file's runtime-config script is the part of the page tied to environment-specific settings. The file itself does not reference the doc directly.

## Notes
- The `@layer` order must match the one that opens `src/styles/main.css`. A layer's position is fixed by the first rule that names it, and the bundler may load component chunk CSS before `main.css`. If the two differ, Vuetify's reset can outrank its own components (for example, a small button rendered at 16px).
- `config.js` is written by `docker/docker-entrypoint.d/` at every container start. It does not exist in dev, unit tests, or `vite preview`. The request falls back to this page, which causes one harmless console error. `src/infrastructure/runtime-config.ts` then reads `import.meta.env` instead.
- `config.js` must load before the module script. It uses the `%BASE_URL%` placeholder rather than a relative path, because a relative `./config.js` would resolve to `/en/products/config.js` on a cold deep link.
- The splash is plain CSS with no framework, because Vuetify and Tailwind are still loading. Its colours mirror the theme's `background` and `on-background` in `src/ui/vuetify/theme.ts`. It exists so a slow API (locale merge, first navigation) doesn't leave a blank page.
