---
source: src/ui/composables/use-theme-color-meta.ts
source_sha256: 8d972be0e0d785dc196373dca1273e00bc8aa87b7771ae2b855fb4752268336d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:30:54.070189+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-theme-color-meta.ts

## Purpose
Keeps the browser's address-bar colour in sync with the app's active Vuetify theme. `index.html` ships `theme-color` meta tags keyed to `prefers-color-scheme`, which are correct before the app boots and for the `system` theme. If a visitor forces dark on a light OS (or the reverse), the browser chrome would keep the OS colour. This composable closes that gap.

## Key elements
- `useThemeColorMeta(): void` is the only export. It calls Vuetify's `useTheme()` and watches `theme.global.current.value.colors.surface`, the app bar's colour. On each change, and immediately on call (`immediate: true`), it writes that value into the `content` attribute of every `<meta name="theme-color">` element in the document.

## Relationships
- Depends on the external packages `vue` (`watch`) and `vuetify` (`useTheme`).
- It has no graph neighbors, so the file doesn't show where it is called. The doc comment says to call it once, where the app shell mounts.

## Notes
- The `theme-color` meta tags it overwrites are the ones shipped in `index.html`, per the module doc comment.
- Non-string colour values are ignored. Vuetify types a colour as `string | number | RGB | HSV`, but the theme file declares hex strings, so the watcher returns early for anything else.
- `global.current` already resolves the `system` theme to light or dark.
- All matching meta tags get the same colour, including both the light and dark variants from `index.html`.
- `Array.from(document.querySelectorAll(...))` is deliberate, and an ESLint `unicorn/prefer-spread` disable covers it. The project's TS `lib` has `"DOM"` without `"DOM.Iterable"`, so a `NodeList` is not iterable.
