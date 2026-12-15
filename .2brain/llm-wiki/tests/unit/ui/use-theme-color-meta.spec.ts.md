---
source: tests/unit/ui/use-theme-color-meta.spec.ts
generated_at: 2026-12-14T12:48:25.304466+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-theme-color-meta.spec.ts

## Purpose
Unit tests for the `useThemeColorMeta` composable. They check that the composable writes the active Vuetify theme's surface colour into the page's `theme-color` meta tags, and keeps them updated when the theme changes, so a forced theme reaches the browser address bar.

## Key elements
- `Probe`: a component that renders nothing. Its `setup()` calls `useThemeColorMeta()` and stores `useTheme()` in the module-level `controller`, so the tests can switch themes.
- `controller`: the `ThemeInstance` captured by the probe. `afterEach` resets it to `undefined`.
- `contents()`: returns the `content` attribute of every `meta[name="theme-color"]` element in the document.
- `mountProbe()`: mounts `Probe` under a real `createVuetify` instance. The instance is built from the app's `light`, `dark` and `variations` exports in the app's Vuetify theme file (`src/ui/vuetify/theme.ts`), with `defaultTheme: 'light'`.
- Test 1: starts with two `theme-color` tags, one for `prefers-color-scheme: light` and one for `dark`, both set to `#000000`. After mount, both hold `light.colors.surface`. After `controller.change('dark')` and `nextTick()`, both hold `dark.colors.surface`.
- Test 2: with no `theme-color` tag on the page, mounting leaves `contents()` empty.

## Relationships
- Tests the `useThemeColorMeta` composable, imported through the `@/ui/composables/use-theme-color-meta.ts` alias.
- Takes its expected colours from the real theme definitions rather than hard-coded values.
- `tests/unit/scripts/pairing/spec-identity.spec.ts` is listed as a graph neighbour. Nothing in this file's content references it directly.

## Notes
- `afterEach` clears `document.head` with `replaceChildren()`, so each test starts with a clean set of tags.
- Both tests call `wrapper.unmount()` at the end.
- The expectations compare against the theme's `surface` colour, not any other colour key.
