---
source: src/ui/composables/use-theme-color-meta.ts
source_sha256: 8d972be0e0d785dc196373dca1273e00bc8aa87b7771ae2b855fb4752268336d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:28:08.510067+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-theme-color-meta.ts

## Purpose
Keeps the browser's address-bar colour in sync with the app's active Vuetify theme. `index.html` ships a pair of `theme-color` meta tags keyed to `prefers-color-scheme`. That works before the app boots and for the `system` theme. It fails when a visitor forces dark on a light OS, or the reverse, because the browser chrome keeps the OS colour. This composable closes that gap.

## Key elements
- `useThemeColorMeta(): void` is the only export. It calls Vuetify's `useTheme()` and sets up a `watch` on `theme.global.current.value.colors.surface`, the app bar's colour. The watch runs immediately and again on every change. Each time, it writes the colour into the `content` attribute of every `<meta name="theme-color">` element in the document.

## Relationships
- It depends on the external packages `vue` (`watch`) and `vuetify` (`useTheme`).
- No other files in the dependency graph are linked to it. Per its doc comment, it should be called once, where the app shell mounts.

## Notes
- `global.current` already resolves the `system` theme to light or dark, so the watcher needs no separate OS-preference handling.
- The watcher skips any `surface` value that isn't a string. Vuetify types colours as `string | number | RGB | HSV`, and the theme file declares hex strings.
- The code uses `Array.from(document.querySelectorAll(...))` and disables the ESLint rule `unicorn/prefer-spread` on that line. The project's TS `lib` has `"DOM"` but not `"DOM.Iterable"`, so a `NodeList` isn't iterable and spreading it wouldn't type-check.
- It updates all matching meta tags, so both tags in the `prefers-color-scheme` pair get the same colour.
