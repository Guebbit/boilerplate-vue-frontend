---
source: tests/unit/ui/use-theme-color-meta.spec.ts
source_sha256: 8114af9c28245323f6eed87cf09e033b9f01e60f05412cc731ce0f684e3c367f
context_sha256: 75526e80d6a0f1aebce574dc6fa9f6cbbec2bd4078a19bf3474f851e43422c90
generated_at: 2026-12-25T00:03:34.277028+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-theme-color-meta.spec.ts

## Purpose
Vitest unit spec for the `useThemeColorMeta` composable. It checks that the composable writes the active Vuetify theme's surface colour into the page's `theme-color` meta tags, and that it updates them when the theme changes. This is how a forced theme reaches the browser's address bar.

## Key elements
- `Probe`: a test component whose `setup()` calls `useThemeColorMeta()` and stores `useTheme()` in the module-level `controller`. It renders nothing (`renderNothing`).
- `mountProbe()`: mounts `Probe` under a real `createVuetify` instance. The instance is built from the app's own `light`, `dark` and `variations` theme exports, with `defaultTheme: 'light'`.
- `contents()`: returns the `content` attribute of every `meta[name="theme-color"]` element.
- Test 1: seeds two `theme-color` tags, one for `(prefers-color-scheme: light)` and one for `dark`, both `#000000`.
  - After mount, both tags equal `light.colors.surface`.
  - After `controller.change('dark')` and `nextTick()`, both equal `dark.colors.surface`.
- Test 2: with no `theme-color` tag on the page, mounting leaves `contents()` as `[]`.
- `afterEach`: clears `document.head` and resets `controller`.

## Relationships
- Tests the `useThemeColorMeta` composable, imported via the `@/ui/composables/use-theme-color-meta.ts` alias.
- Builds its Vuetify instance from the real `light`, `dark` and `variations` theme definitions (imported via `@/ui/vuetify/theme.ts`), so the expected colours are not hard-coded.
- `tests/unit/scripts/pairing/spec-identity.spec.ts` is a graph neighbour. This file doesn't import it or call into it, so there is no direct interaction visible here.

## Notes
- Both tags get the same colour. The `media` attributes on the seeded tags don't change the result.
- The tests unmount the wrapper manually, and `afterEach` empties `document.head` so tags don't leak between tests.
