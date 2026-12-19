---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/ui/vuetify/
files: 5
updated: 2026-12-14T09:38:26.384336+00:00
---

# src/ui/vuetify/

## Purpose

This module configures Vuetify for the app. It builds the single Vuetify instance and supplies the theme, icon wiring, breakpoints and form-field error binding that go with it. Vuetify owns colour, typography and component defaults. Tailwind owns spacing, type size, z-index and layout.

## Key parts

- **`index.ts`**: builds and default-exports the app's Vuetify instance with `createVuetify`. It wires together the theme, icon set, locale messages, breakpoints and app-wide component `defaults`.
- **`theme.ts`**: the theme as plain data: light and dark colour maps, variation settings and a few literal colour lists. It imports only the `ThemeDefinition` type. That keeps it loadable by lint rules and specs, which can't load `index.ts` because of `vuetify/styles`, the icon set and a storage read.
- **`breakpoints.ts`**: the breakpoint thresholds and the width under which Vuetify treats a screen as "mobile". They are meant to line up with Tailwind's, so `useDisplay()`, `VRow`/`VCol` and `sm:`/`md:`/`lg:` switch at the same widths.
- **`icons.ts`**: makes `lucide-vue-next` Vuetify's icon system. It exports an alias map for Vuetify's internal icon names and an icon set that renders them. The app avoids shipping `@mdi/font` this way.
- **`field-error.ts`**: a helper meant to be spread onto a field with `v-bind`. It sets both `error-messages` (the visible message) and `aria-invalid` (screen-reader announcement, and what the form toolkit's `revealErrors()` looks for when focusing the first invalid field).

## How it connects

- `src/main.ts` installs the instance from `index.ts`.
- `src/styles/main.css` aliases the Vuetify colours into Tailwind. The breakpoints are tuned to match Tailwind's.
- `theme.ts` is plain data, so tooling such as lint rules and specs can read the same colours as the app. The repository root and `scripts/` are listed as dependency-graph neighbours. The material provided doesn't describe any specific relationship with `scripts/`.
- Design-token ownership is documented in `docs/understand/design-system.md`.

## Where to start

- `index.ts`: shows how the theme, icons, locale, breakpoints and component defaults fit together.
- `theme.ts`: the colour definitions, which are the source of truth for both Vuetify and the Tailwind aliases.

## Connected modules
```mermaid
flowchart LR
    m_src_ui_vuetify["src/ui/vuetify/"]
    m_scripts["scripts/<br/>17 files"]
    m_src_ui_vuetify --- m_scripts
    style m_src_ui_vuetify stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]]

## Files
- `src/ui/vuetify/breakpoints.ts` — Single home for display configuration: the breakpoint thresholds and the width under which Vuetify treats a screen as "mobile". The thresholds are meant to line up with Tailwind's, so `useDisplay()`, `VRow`/`VCol` and Tailwind's `sm:`/`md:`/`lg:` prefixes all switch layout at the same widths. Vuetify's own defaults don't line up with Tailwind's, hence the override.
- `src/ui/vuetify/field-error.ts` — Provides a single helper that binds a form field's error state in two ways at once: Vuetify's `error-messages` prop (the visible message) and `aria-invalid` (what screen readers announce, and what the form toolkit's `revealErrors()` looks for when focusing the first invalid field). It is meant to be spread onto a field with `v-bind`.
- `src/ui/vuetify/icons.ts` — Wires `lucide-vue-next` into Vuetify as its icon system. It keeps the app on a single icon library (lucide, already used in views) instead of shipping the `@mdi/font` icon-font payload. It exports an alias map for Vuetify's internal icon names and an icon set that renders them.
- `src/ui/vuetify/index.ts` — Builds and default-exports the app's single Vuetify instance via `createVuetify`. It wires together the theme, icon set, locale messages, breakpoints and app-wide component `defaults`. `src/main.ts` installs it. Vuetify owns colour, typography and component defaults, while Tailwind owns spacing, type size, z-index and layout, and aliases the Vuetify colours (see `src/styles/main.css`). Design-token ownership is documented in `docs/understand/design-system.md`.
- `src/ui/vuetify/theme.ts` — Holds the Vuetify theme as plain data: the light and dark colour maps, Vuetify's variation settings, and a few literal colour lists. It is kept separate from `index.ts` because that file builds the Vuetify instance (importing `vuetify/styles`, the icon set and a storage read), which a lint rule or a spec can't load. This file imports only the `ThemeDefinition` type, so tooling and the app read the same colours.

---
[[target-repo_INDEX|← target-repo index]]
