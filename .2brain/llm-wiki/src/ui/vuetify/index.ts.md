---
source: src/ui/vuetify/index.ts
source_sha256: 192ccf5439036bc3721aad1c5fc1b0daf505fc7bc05d98397dafa34ae93160e6
context_sha256: 73c727d37b70060d8db139b5237aaf30aff49781a28f15b230bdf19c948f89cc
generated_at: 2026-12-29T06:15:32.662796+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/vuetify/index.ts

## Purpose
Creates and default-exports the app's single Vuetify instance, wiring together the theme, icon set, breakpoints, locale and app-wide component `defaults`. It is the place where Vuetify's share of the design tokens (colour, typography, component personality) lives; Tailwind owns spacing, type size, z-index and layout and aliases the Vuetify colours. Downstream projects restyle the app by editing `./theme.ts` and the `defaults` block here.

## Key elements
- **Default export** – `createVuetify({...})`, installed by `src/main.ts`.
- **`display`** – breakpoint config imported from `./breakpoints.ts`. Its thresholds mirror Tailwind's, and `mobile` starts below `sm`.
- **`theme`**
  - `defaultTheme` is `readThemePreference() ?? 'system'`. A visitor who has toggled the theme before gets that choice back. Everyone else follows the OS preference.
  - `themes: { light, dark }` and `variations` come from `./theme.ts`. `variations` generates variants such as `primary-darken-1` for gradients and hover states.
- **`icons`** – `lucide` is the default set. `aliases` and `sets` come from `./icons.ts` (`lucideAliases`, `lucideIconSet`).
- **`locale`** – `en` with `en` fallback. Messages for `en` and `it` come from `vuetify/locale`. These are Vuetify's own strings (data-table, pagination, aria-labels).
- **`defaults`** – the app-wide component personality:
  - `VBtn`: `rounded: 'lg'`, `text-none` class, flat variant.
  - `VCard`: `rounded: 'xl'`.
  - `VDialog`: `contentProps.class = 'dialog-content'`.
  - Text-like inputs (`VTextField`, `VTextarea`, `VSelect`, `VAutocomplete`, `VCombobox`, `VFileInput`): outlined, comfortable density, `primary` colour.
  - `VCheckbox` and `VSwitch` (also `inset`): `primary` colour.
  - `VAlert`: `rounded: 'lg'`, tonal variant.
  - `VChip`: `rounded: 'pill'`.
  - `VPagination`: `rounded: 'circle'`, `primary` active colour.
  - `VDataTable`: `hover: true`.
  - `VTooltip`: `location: 'top'`.

## Relationships
- `./breakpoints.ts` supplies `display`.
- `./icons.ts` supplies the Lucide icon aliases and set.
- `./theme.ts` supplies the `light` and `dark` themes and the colour `variations`.
- `@/infrastructure/theme-preference.ts` supplies `readThemePreference` for the initial theme.
- `tests/cross-cutting/css-guidelines.spec.ts` is a graph neighbour. The file content does not show how it uses this module.
- `src/styles/main.css` styles the `dialog-content` class, and Tailwind aliases the Vuetify colours there.
- `LayoutDefault` keeps Vuetify's locale in sync with the vue-i18n app locale.

## Notes
- The `dialog-content` class is padded by `main.css` below `sm`, so a toast never covers a dialog's buttons.
- Only `en` and `it` Vuetify messages are registered.
- The ownership split between Vuetify and Tailwind is documented in `docs/understand/design-system.md`.
