---
source: tests/unit/ui/use-theme-color-meta.spec.ts
generated_at: 2026-12-19T06:49:46.931457+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-theme-color-meta.spec.ts

## Purpose
Vitest unit spec for the `useThemeColorMeta` composable. It checks that the composable writes the active Vuetify theme's surface colour into the page's `theme-color` meta tags. Switching themes then updates those tags, so a forced theme reaches the browser's address bar.

## Key elements
- `Probe`: a test component. Its setup calls `useThemeColorMeta()` and stores the `useTheme()` controller in the module-level `controller`. It renders nothing (`renderNothing`).
- `controller`: the captured `ThemeInstance`. Tests use it to call `change('dark')`. It is reset in `afterEach`.
- `contents()`: returns the `content` attribute of every `meta[name="theme-color"]` element in the document.
- `mountProbe()`: mounts `Probe` under a real `createVuetify` instance. The instance is built from the app's own `light`, `dark` and `variations` exports (imported from `@/ui/vuetify/theme.ts`), with `defaultTheme: 'light'`.
- Test 1: seeds two `theme-color` tags (light and dark `prefers-color-scheme` media) with `#000000`.
  - After mount, both tags equal `light.colors.surface`.
  - After `controller.change('dark')` and `nextTick()`, both equal `dark.colors.surface`.
- Test 2: with no `theme-color` tag in the page, mounting leaves `contents()` as `[]`.
- `afterEach`: clears `document.head` with `replaceChildren()` and resets `controller`.

## Relationships
- Tests the `useThemeColorMeta` composable (imported from `@/ui/composables/use-theme-color-meta.ts`) and takes its expected colours from the app's Vuetify theme module rather than hard-coding them.
- The listed graph neighbour, `tests/unit/scripts/pairing/spec-identity.spec.ts`, is not imported or referenced in this file's content. No direct interaction is visible.

## Notes
- The spec uses a real Vuetify instance, not a mock.
- Both tags are asserted to receive the same colour, whatever their `media` attribute says.
- Each test calls `wrapper.unmount()` itself, so it runs only if the assertions before it pass.
