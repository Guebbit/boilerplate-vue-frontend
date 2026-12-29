---
source: index.html
source_sha256: 6b04ba2b0579543890e08c03a2143c4382e496655f4ec3bea4b32bd3d7cb1b1e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:02:22.635130+00:00
model: claude-code:claude-sonnet-5-5
---

# index.html

## Purpose
The HTML entry point for a Vue 3 boilerplate app (accounts, notes, languages). It sets up head metadata, shows a static loading splash before any JavaScript runs, and loads the runtime config script and the app bundle.

## Key elements
- **Head metadata**: description (with an `%APP_NAME%` placeholder), favicon/apple-touch/mask-icon/manifest links under `/favicon/`, and MS tile settings.
- **`theme-color` metas**: a light (`#ffffff`) and a dark (`#171b23`) variant, selected by `prefers-color-scheme`. They cover first paint and the `system` theme. The comment says `useThemeColorMeta` rewrites both once the app is up.
- **`<title>%APP_NAME%</title>`**: the pre-boot default. The router replaces it on every navigation with `<page> — <app name>`.
- **Inline `<style>`**:
  - Declares the CSS layer order `vuetify-core, vuetify-components, vuetify-overrides, vuetify-utilities, theme, base, components, utilities, vuetify-final`.
  - Defines the `.app-splash` and `.app-splash__spinner` styles. These have light and dark colours, a spin animation, and no animation under `prefers-reduced-motion`.
- **`<noscript>`**: tells the user to enable JavaScript.
- **`<div id="app">`**: the Vue mount point. It contains the splash (`role="status"`, `aria-label="Loading"`), which Vue replaces on mount.
- **`<script src="%BASE_URL%config.js">`**: classic script that loads runtime configuration. It must load before the app bundle.
- **`<script type="module" src="/src/main.ts">`**: the app bundle entry.

## Relationships
No graph neighbors. References in the file's comments and tags:
- `src/main.ts`: the module entry that boots the app.
- `src/styles/main.css`: opens with the same layer-order statement, which must match the one here.
- `src/ui/vuetify/theme.ts`: the source of the splash colours (the theme's `background` and `on-background`).
- `src/infrastructure/runtime-config.ts`: reads `import.meta.env` when `config.js` is absent.
- `docker/docker-entrypoint.d/`: writes `config.js` at every container start.
- `useThemeColorMeta`: updates the `theme-color` metas at runtime.
- The router: updates the title.

## Notes
- **Layer order must match `main.css`.** A layer's place is fixed by the first rule that names it, and the bundler may load component chunk CSS before `main.css`. If the two statements differ, Vuetify's reset could outrank its components (the comment cites a small button rendering at 16px).
- **`config.js` is absent in dev, unit tests and `vite preview`.** The request then falls back to this page, which causes one harmless console error.
- **`%BASE_URL%` is used instead of a relative path.** A relative `./config.js` would resolve wrongly on a cold deep link such as `/en/products/`.
- **The splash colours are hard-coded** (`#1d2433`/`#f6f7fb` light, `#e7eaf1`/`#0e1116` dark) and must be kept in sync with the theme by hand.
- **Placeholders** `%APP_NAME%` and `%BASE_URL%` are substituted at build or serve time.
