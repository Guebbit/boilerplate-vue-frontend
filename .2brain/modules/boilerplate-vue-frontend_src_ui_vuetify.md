---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/ui/vuetify/
files: 5
updated: 2026-12-29T05:20:05.026866+00:00
---

# src/ui/vuetify/

## Purpose

This module builds and configures the app's single Vuetify instance. It holds the display breakpoints, the icon wiring, the theme colours and a form-field error helper. Vuetify owns colour, typography and component defaults. Tailwind owns spacing, type size, z-index and layout, and aliases the Vuetify colours (see `src/styles/main.css`). Downstream projects restyle the app by editing `theme.ts` and the `defaults` block in `index.ts`.

## Key parts

- **`index.ts`**: creates and default-exports the Vuetify instance. It combines the theme, icon set, breakpoints, locale messages and app-wide component `defaults`.
- **`theme.ts`**: the theme as plain data. It has the light and dark colour maps, Vuetify's variation settings and a few literal colour lists. It is kept apart from `index.ts` because `index.ts` imports `vuetify/styles`, the icon set and a storage read, which a lint rule or spec can't load. It imports only the `ThemeDefinition` type, so tooling and the app read the same colours.
- **`breakpoints.ts`**: the breakpoint thresholds and the width under which Vuetify treats a screen as "mobile". They are meant to match Tailwind's, so `useDisplay()`, `VRow`/`VCol` and the `sm:`/`md:`/`lg:` prefixes switch layout at the same widths. Vuetify's own defaults don't match Tailwind's, so this file overrides them.
- **`icons.ts`**: makes `lucide-vue-next` Vuetify's icon system. It exports an alias map for Vuetify's internal icon names and an icon set that renders them. This keeps the app on one icon library and avoids shipping the `@mdi/font` icon font.
- **`field-error.ts`**: a helper meant to be spread onto a field with `v-bind`. It sets Vuetify's `error-messages` (the visible message) and `aria-invalid` (what screen readers announce, and what the form toolkit's `revealErrors()` uses to find the first invalid field).

## How it connects

- The dependency graph links this module to the repository root and to `scripts/`. The provided material doesn't say which files or imports create those links, so I won't guess.
- Tailwind's colour aliases in `src/styles/main.css` follow the Vuetify theme, and the breakpoints here are meant to match Tailwind's.
- The design rationale is in `docs/understand/design-system.md`.
- `theme.ts` is kept free of app-side imports so lint rules and specs can load it. This is the likely reason tooling such as `scripts/` shows up in the graph, but that is an inference.

## Where to start

- `index.ts`: it shows how the theme, icons, breakpoints, locale and component defaults fit together, and it is where restyling happens.
- `theme.ts`: it holds the actual colour values you would change to restyle the app.

## Connected modules
```mermaid
flowchart LR
    m_src_ui_vuetify["src/ui/vuetify/"]
    m_scripts["scripts/<br/>9 files"]
    m_src_ui_vuetify --- m_scripts
    style m_src_ui_vuetify stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts|scripts/]]

## Files
- `src/ui/vuetify/breakpoints.ts` — Single home for display configuration: the breakpoint thresholds and the width under which Vuetify treats a screen as "mobile". The thresholds are meant to line up with Tailwind's, so `useDisplay()`, `VRow`/`VCol` and Tailwind's `sm:`/`md:`/`lg:` prefixes all switch layout at the same widths. Vuetify's own defaults don't line up with Tailwind's, hence the override.
- `src/ui/vuetify/field-error.ts` — Provides a single helper that binds a form field's error state in two ways at once: Vuetify's `error-messages` prop (the visible message) and `aria-invalid` (what screen readers announce, and what the form toolkit's `revealErrors()` looks for when focusing the first invalid field). It is meant to be spread onto a field with `v-bind`.
- `src/ui/vuetify/icons.ts` — Wires `lucide-vue-next` into Vuetify as its icon system. It keeps the app on a single icon library (lucide, already used in views) instead of shipping the `@mdi/font` icon-font payload. It exports an alias map for Vuetify's internal icon names and an icon set that renders them.
- `src/ui/vuetify/index.ts` — Creates and default-exports the app's single Vuetify instance. It wires together the theme, icon set, breakpoints, locale messages and app-wide component `defaults`. Vuetify owns colour, typography and component defaults. Tailwind owns spacing, type size, z-index and layout, and aliases the Vuetify colours (see `src/styles/main.css`). Downstream projects restyle the app by editing `./theme.ts` and the `defaults` block here. The design rationale is in `docs/understand/design-system.md`.
- `src/ui/vuetify/theme.ts` — Holds the Vuetify theme as plain data: the light and dark colour maps, Vuetify's variation settings, and a few literal colour lists. It is kept separate from `index.ts` because that file builds the Vuetify instance (importing `vuetify/styles`, the icon set and a storage read), which a lint rule or a spec can't load. This file imports only the `ThemeDefinition` type, so tooling and the app read the same colours.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
