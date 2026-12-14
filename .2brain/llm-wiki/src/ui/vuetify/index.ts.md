---
source: src/ui/vuetify/index.ts
source_sha256: 3e98e2ff17a324ec28512e6c9facc9ecc889e664bd11d5475fb41547b64500f9
context_sha256: 73c727d37b70060d8db139b5237aaf30aff49781a28f15b230bdf19c948f89cc
generated_at: 2026-12-14T08:37:03.064625+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/vuetify/index.ts

## Purpose
Builds and default-exports the app's single Vuetify instance via `createVuetify`. It wires together the theme, icon set, locale messages, breakpoints and app-wide component `defaults`. `src/main.ts` installs it. Vuetify owns colour, typography and component defaults, while Tailwind owns spacing, type size, z-index and layout, and aliases the Vuetify colours (see `src/styles/main.css`). Design-token ownership is documented in `docs/understand/design-system.md`.

## Key elements
- **Default export**: the `createVuetify({...})` instance.
- **`display`**: breakpoint thresholds, imported from `src/ui/vuetify/breakpoints.ts`.
- **`theme`**:
  - `defaultTheme` is `readThemePreference() ?? 'system'`.
  - `themes` is `{ light, dark }`.
  - `variations` generates the `primary-darken-1`-style colours used by gradients and hover states.
- **`icons`**: `lucide` is the default set. It uses `lucideAliases` and `lucideIconSet` from `src/ui/vuetify/icons.ts`.
- **`locale`**: `en` is the locale and fallback, with `en` and `it` messages from `vuetify/locale`. These cover Vuetify's own strings (data-table, pagination, aria-labels).
- **`defaults`**: the app-wide component personality. For example:
  - `VBtn` is rounded `lg`, `text-none` and `flat`.
  - `VCard` is rounded `xl`.
  - Text-like inputs (`VTextField`, `VTextarea`, `VSelect`, `VAutocomplete`, `VCombobox`, `VFileInput`) are `outlined`, `comfortable` and coloured `primary`.
  - `VSwitch` is `inset`.
  - `VAlert` is `tonal`.
  - `VChip` is `pill`.
  - `VPagination` is `circle`.
  - `VDataTable` has `hover`.
  - `VTooltip` is placed at `top`.
- Importing `vuetify/styles` here loads Vuetify's global stylesheet.

## Relationships
- `src/ui/vuetify/breakpoints.ts` supplies `display`. Its thresholds mirror Tailwind's, and `mobile` starts below `sm`.
- `src/ui/vuetify/icons.ts` supplies the Lucide aliases and icon set.
- `src/ui/vuetify/theme.ts` supplies the `light` and `dark` themes and the `variations` config. The colours live there as data.
- `tests/cross-cutting/css-guidelines.spec.ts` is related to this file in the dependency graph. The file's content does not show how.

## Notes
- Downstream projects restyle the app by editing `src/ui/vuetify/theme.ts` and the `defaults` block here.
- The initial theme is read once, when the module is evaluated, via `readThemePreference()`, which restores a visitor's earlier explicit theme choice. Without a stored preference it falls back to Vuetify's `'system'` theme, which follows the OS.
- Locale `messages` are registered for `en` and `it` only. The file comments say `LayoutDefault` watches the app locale to keep Vuetify's locale in sync with vue-i18n.
