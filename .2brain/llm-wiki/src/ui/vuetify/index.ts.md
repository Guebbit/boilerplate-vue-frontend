---
source: src/ui/vuetify/index.ts
source_sha256: 3e98e2ff17a324ec28512e6c9facc9ecc889e664bd11d5475fb41547b64500f9
context_sha256: 73c727d37b70060d8db139b5237aaf30aff49781a28f15b230bdf19c948f89cc
generated_at: 2026-12-14T11:34:42.571521+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/vuetify/index.ts

## Purpose
Creates and exports the app's single Vuetify instance, wiring together the theme, icon set, locale and app-wide component `defaults`. Vuetify owns colour, typography and component defaults. Tailwind owns spacing, type size, z-index and layout, and aliases the Vuetify colours (see `src/styles/main.css`). Downstream projects restyle the app by editing `src/ui/vuetify/theme.ts` and the `defaults` block here.

## Key elements
- **Default export** – the result of `createVuetify({...})`, installed by `src/main.ts`.
- **`display`** – breakpoint config imported from `src/ui/vuetify/breakpoints.ts`.
- **`theme`**
  - `defaultTheme` is `readThemePreference()` (from `src/infrastructure/theme-preference.ts`) or `'system'` if there is no saved preference. A visitor who toggled the theme before gets that choice back, and everyone else follows the OS preference.
  - `themes` is `{ light, dark }`.
  - `variations` generates `primary-darken-1` and similar shades, used by gradients and hover states.
- **`icons`** – default set `lucide`, using `lucideAliases` and `lucideIconSet` from `src/ui/vuetify/icons.ts`.
- **`locale`** – `en` with `en` as fallback. Messages are Vuetify's `en` and `it` bundles, which cover strings such as data-table, pagination and aria-labels.
- **`defaults`** – the app-wide "personality":
  - `VBtn` is rounded `lg`, flat, with `text-none`.
  - `VCard` is rounded `xl`.
  - `VTextField`, `VTextarea`, `VSelect`, `VAutocomplete`, `VCombobox` and `VFileInput` are outlined, comfortable density and `primary` colour.
  - `VCheckbox` uses the `primary` colour.
  - `VSwitch` is `primary` and inset.
  - `VAlert` is rounded `lg` and tonal.
  - `VChip` is a rounded pill.
  - `VPagination` is circular with `primary` as the active colour.
  - `VDataTable` has `hover` on.
  - `VTooltip` is placed at the top.

## Relationships
- `src/ui/vuetify/breakpoints.ts` supplies `display`. Its thresholds mirror Tailwind's, and `mobile` starts below `sm`.
- `src/ui/vuetify/icons.ts` supplies the Lucide aliases and icon set.
- `src/ui/vuetify/theme.ts` supplies the `light` and `dark` theme definitions and the `variations` config. The colours are data there, and the personality lives here.
- `tests/cross-cutting/css-guidelines.spec.ts` is a neighbor in the dependency graph. The file itself shows no direct interaction with it.
- `LayoutDefault` watches the app locale to keep Vuetify's locale in sync with vue-i18n. That is documented in a comment, and the sync code is not in this file.

## Notes
- The side-effect import `vuetify/styles` loads Vuetify's global stylesheet.
- `readThemePreference()` (from `src/infrastructure/theme-preference.ts`) runs at import time, so the initial theme is fixed when the module first loads.
- The token-ownership rationale is documented in `docs/understand/design-system.md`.
