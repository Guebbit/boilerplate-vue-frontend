---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/ui/vuetify/
files: 5
updated: 2026-12-29T06:26:08.488095+00:00
---

# src/ui/vuetify/

## Purpose

This module builds and configures the app's single Vuetify instance. It holds Vuetify's share of the design tokens (colour, typography, component personality), the icon system, and the display breakpoints. Tailwind owns spacing, type size, z-index and layout, and it aliases the Vuetify colours. Downstream projects restyle the app by editing `theme.ts` and the `defaults` block in `index.ts`.

## Key parts

- **`index.ts`**: Creates and default-exports the Vuetify instance. It wires together the theme, icon set, breakpoints, locale and app-wide component `defaults`.
- **`theme.ts`**: The light and dark colour maps and the colour-variation settings, kept as plain data. It imports only a type, so lint rules, scripts and specs can load the same colours the app runs on without pulling in `index.ts`.
- **`breakpoints.ts`**: The breakpoint thresholds and the width below which Vuetify treats a screen as mobile. The values mirror Tailwind's (defined in `src/styles/main.css`). `useDisplay()`, `VRow`/`VCol` and Tailwind's `sm:`/`md:`/`lg:` classes therefore change layout at the same widths.
- **`icons.ts`**: Makes `lucide-vue-next` the Vuetify icon system, so the app doesn't ship the `@mdi/font` payload and uses one icon library. It exports an alias map for the icon names Vuetify components use internally, and an icon-set renderer that turns an icon into a vnode.
- **`field-error.ts`**: A helper that binds a field's error state in two ways. It sets `error-messages` for the visible message and `aria-invalid` for screen readers. The form toolkit's `revealErrors()` also looks for `aria-invalid` when it focuses the first invalid field. Use it by spreading the result onto a field with `v-bind`.

## How it connects

- **Repository root**: Tailwind's breakpoints in `src/styles/main.css` are the source of truth that `breakpoints.ts` mirrors. Tailwind in turn aliases the Vuetify colours defined here.
- **`scripts/`**: `theme.ts` is deliberately free of Vuetify and style imports so that scripts, lint rules and specs can load the same colour data the app uses.

## Where to start

- `index.ts`: It shows how the theme, icons, breakpoints and component defaults come together, and it is where most restyling happens.
- `theme.ts`: This is the colour data you will edit most often. It is small and standalone.

## Connected modules
```mermaid
flowchart LR
    m_src_ui_vuetify["src/ui/vuetify/"]
    m_scripts["scripts/<br/>26 files"]
    m_src_ui_vuetify --- m_scripts
    style m_src_ui_vuetify stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts|scripts/]]

## Files
- `src/ui/vuetify/breakpoints.ts` — Single home for display configuration: the breakpoint thresholds and the width below which Vuetify treats a screen as "mobile". The thresholds mirror Tailwind's (defined in `src/styles/main.css`), so `useDisplay()`, `VRow`/`VCol` and Tailwind's `sm:`/`md:`/`lg:` classes agree on where the layout changes.
- `src/ui/vuetify/field-error.ts` — Provides a single helper that binds a form field's error state in two ways at once. It sets Vuetify's `error-messages`, which is the visible message. It also sets `aria-invalid`, which screen readers announce and which the form toolkit's `revealErrors()` looks for when it focuses the first invalid field. Spread the result onto a field with `v-bind`.
- `src/ui/vuetify/icons.ts` — Makes `lucide-vue-next` the icon system for Vuetify. It avoids shipping the `@mdi/font` icon-font payload and keeps the app on one icon library, the one already used in views. It exports an alias map for the icon names Vuetify components use internally, and an icon-set renderer that turns an icon into a vnode.
- `src/ui/vuetify/index.ts` — Creates and default-exports the app's single Vuetify instance, wiring together the theme, icon set, breakpoints, locale and app-wide component `defaults`. It is the place where Vuetify's share of the design tokens (colour, typography, component personality) lives; Tailwind owns spacing, type size, z-index and layout and aliases the Vuetify colours. Downstream projects restyle the app by editing `./theme.ts` and the `defaults` block here.
- `src/ui/vuetify/theme.ts` — Holds the app's Vuetify theme as plain data: the light and dark colour maps plus the settings for generated colour variations. It is kept separate from `index.ts`, which builds the Vuetify instance and pulls in styles, icons and a storage read. This file imports only a type, so lint rules, scripts and specs can load the same colours the app runs on.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
