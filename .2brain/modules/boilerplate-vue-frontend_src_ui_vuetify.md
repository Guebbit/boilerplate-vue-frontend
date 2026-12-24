---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/ui/vuetify/
files: 5
updated: 2026-12-24T04:36:04.804684+00:00
---

# src/ui/vuetify/

## Purpose

This module builds and configures the app's single Vuetify instance. It owns the theme colours, icon system, breakpoints, locale messages and app-wide component defaults. Vuetify handles colour, typography and component defaults. Tailwind handles spacing, type size, z-index and layout.

## Key parts

- **`index.ts`**: Calls `createVuetify` and default-exports the instance. It combines the theme, icon set, locale messages, breakpoints and component `defaults`. `src/main.ts` installs it.
- **`theme.ts`**: The light and dark colour maps, Vuetify's variation settings and a few literal colour lists, all as plain data. It imports only the `ThemeDefinition` type. That lets lint rules and specs load it, which they can't do with `index.ts` (it imports `vuetify/styles`, the icon set and a storage read).
- **`breakpoints.ts`**: The breakpoint thresholds and the width under which Vuetify treats a screen as "mobile". The values are meant to match Tailwind's. `useDisplay()`, `VRow`/`VCol` and `sm:`/`md:`/`lg:` then switch layout at the same widths.
- **`icons.ts`**: Makes `lucide-vue-next` Vuetify's icon system. It exports an alias map for Vuetify's internal icon names and an icon set that renders them. This keeps the app on one icon library and avoids the `@mdi/font` payload.
- **`field-error.ts`**: A helper to spread onto a form field with `v-bind`. It sets Vuetify's `error-messages` (the visible message) and `aria-invalid` (what screen readers announce). The form toolkit's `revealErrors()` also looks for `aria-invalid` when it focuses the first invalid field.

## How it connects

- **Repository root**: `src/main.ts` installs the instance from `index.ts`. `src/styles/main.css` aliases the Vuetify colours into Tailwind. `docs/understand/design-system.md` documents design-token ownership.
- **`scripts/`**: The dependency graph links this module to `scripts/`. The source material doesn't say how. The likely reason is that `theme.ts` is plain data that tooling can read, but that is not confirmed.

## Where to start

- **`index.ts`**: It shows how the theme, icons, locale, breakpoints and defaults fit together.
- **`theme.ts`**: It holds the actual colour values. Tooling and the app both read it.

## Connected modules
```mermaid
flowchart LR
    m_src_ui_vuetify["src/ui/vuetify/"]
    m_scripts["scripts/<br/>14 files"]
    m_src_ui_vuetify --- m_scripts
    style m_src_ui_vuetify stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts|scripts/]]

## Files
- `src/ui/vuetify/breakpoints.ts` — Single home for display configuration: the breakpoint thresholds and the width under which Vuetify treats a screen as "mobile". The thresholds are meant to line up with Tailwind's, so `useDisplay()`, `VRow`/`VCol` and Tailwind's `sm:`/`md:`/`lg:` prefixes all switch layout at the same widths. Vuetify's own defaults don't line up with Tailwind's, hence the override.
- `src/ui/vuetify/field-error.ts` — Provides a single helper that binds a form field's error state in two ways at once: Vuetify's `error-messages` prop (the visible message) and `aria-invalid` (what screen readers announce, and what the form toolkit's `revealErrors()` looks for when focusing the first invalid field). It is meant to be spread onto a field with `v-bind`.
- `src/ui/vuetify/icons.ts` — Wires `lucide-vue-next` into Vuetify as its icon system. It keeps the app on a single icon library (lucide, already used in views) instead of shipping the `@mdi/font` icon-font payload. It exports an alias map for Vuetify's internal icon names and an icon set that renders them.
- `src/ui/vuetify/index.ts` — Builds and default-exports the app's single Vuetify instance via `createVuetify`. It wires together the theme, icon set, locale messages, breakpoints and app-wide component `defaults`. `src/main.ts` installs it. Vuetify owns colour, typography and component defaults, while Tailwind owns spacing, type size, z-index and layout, and aliases the Vuetify colours (see `src/styles/main.css`). Design-token ownership is documented in `docs/understand/design-system.md`.
- `src/ui/vuetify/theme.ts` — Holds the Vuetify theme as plain data: the light and dark colour maps, Vuetify's variation settings, and a few literal colour lists. It is kept separate from `index.ts` because that file builds the Vuetify instance (importing `vuetify/styles`, the icon set and a storage read), which a lint rule or a spec can't load. This file imports only the `ThemeDefinition` type, so tooling and the app read the same colours.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
