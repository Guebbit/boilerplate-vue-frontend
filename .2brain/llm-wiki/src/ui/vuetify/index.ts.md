---
source: src/ui/vuetify/index.ts
source_sha256: 192ccf5439036bc3721aad1c5fc1b0daf505fc7bc05d98397dafa34ae93160e6
context_sha256: 73c727d37b70060d8db139b5237aaf30aff49781a28f15b230bdf19c948f89cc
generated_at: 2026-12-29T05:14:08.208740+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/vuetify/index.ts

## Purpose
Creates and default-exports the app's single Vuetify instance. It wires together the theme, icon set, breakpoints, locale messages and app-wide component `defaults`. Vuetify owns colour, typography and component defaults. Tailwind owns spacing, type size, z-index and layout, and aliases the Vuetify colours (see `src/styles/main.css`). Downstream projects restyle the app by editing `./theme.ts` and the `defaults` block here. The design rationale is in `docs/understand/design-system.md`.

## Key elements
- **Default export**: the result of `createVuetify({...})`, installed by `src/main.ts`.
- **`display`**: breakpoint thresholds, imported from `./breakpoints.ts`.
- **`theme`**:
  - `themes` are `{ light, dark }` and `variations` is generated for gradients and hover states (for example `primary-darken-1`). Both come from `./theme.ts`.
  - `defaultTheme` is `readThemePreference() ?? 'system'`. A saved choice wins, otherwise Vuetify follows the OS preference.
- **`icons`**: default set `lucide`, with `aliases` and `sets` taken from `./icons.ts`.
- **`locale`**: `en` is both the locale and the fallback. Messages for `en` and `it` come from `vuetify/locale`.
- **`defaults`**: the app-wide component personality. It covers these components:
  - **`VBtn`**: rounded `lg`, no text transform (`text-none`), `flat` variant.
  - **`VCard`**: rounded `xl`.
  - **`VDialog`**: adds the `dialog-content` class to `contentProps`.
  - **Text-like inputs** (`VTextField`, `VTextarea`, `VSelect`, `VAutocomplete`, `VCombobox`, `VFileInput`): `outlined`, `comfortable` density, `primary` colour.
  - **`VCheckbox`, `VSwitch`**: `primary` colour. `VSwitch` is also `inset`.
  - **`VAlert`**: rounded `lg`, `tonal` variant.
  - **`VChip`**: `pill` shape.
  - **`VPagination`**: `circle` shape, `primary` active colour.
  - **`VDataTable`**: `hover` on.
  - **`VTooltip`**: location `top`.
- Side-effect import of `vuetify/styles`.

## Relationships
- `./breakpoints.ts`: provides `display`. The comment says its thresholds mirror Tailwind's and that `mobile` starts below `sm`.
- `./icons.ts`: provides `lucideAliases` and `lucideIconSet` for the `lucide` icon set.
- `./theme.ts`: provides the `light` and `dark` themes and the `variations` config. These hold the colour data, while this file holds the component personality.
- `@/infrastructure/theme-preference.ts`: `readThemePreference()` supplies the initial theme.
- `tests/cross-cutting/css-guidelines.spec.ts`: a cross-cutting test linked to this file in the dependency graph. Its contents aren't shown, so the exact checks aren't documented here.
- `src/main.ts` installs the instance. `src/styles/main.css` defines the `dialog-content` padding class and aliases the Vuetify colours in Tailwind.
- `LayoutDefault` watches the app locale (vue-i18n) and keeps Vuetify's locale in sync.

## Notes
- Vuetify's locale is configured statically here (`en`). Per the comment, syncing it with vue-i18n is done elsewhere, in `LayoutDefault`.
- The `dialog-content` class on `VDialog` only works because `main.css` pads it below `sm`. The comment says this stops a toast from lying on a dialog's buttons.
- Fixed values like `'lg'` and `'xl'` live in `defaults`, so a view overrides them per component rather than globally.
