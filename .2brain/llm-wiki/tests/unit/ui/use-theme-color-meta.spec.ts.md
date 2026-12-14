---
source: tests/unit/ui/use-theme-color-meta.spec.ts
source_sha256: 8114af9c28245323f6eed87cf09e033b9f01e60f05412cc731ce0f684e3c367f
context_sha256: 75526e80d6a0f1aebce574dc6fa9f6cbbec2bd4078a19bf3474f851e43422c90
generated_at: 2026-12-14T09:31:57.664719+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-theme-color-meta.spec.ts

## Purpose
Unit tests for the `useThemeColorMeta` composable (`src/ui/composables/use-theme-color-meta.ts`). They verify that switching the Vuetify theme rewrites the page's `theme-color` meta tags to the active theme's surface colour, so a forced theme is reflected in the browser's address bar.

## Key elements
- `Probe` — a render-nothing component whose `setup()` calls `useThemeColorMeta()` and stores Vuetify's `useTheme()` result in the module-level `controller`.
- `mountProbe()` — mounts `Probe` with a real `createVuetify` instance built from the app's `light`, `dark` and `variations` exports in `src/ui/vuetify/theme.ts`, with `defaultTheme: 'light'`.
- `contents()` — returns the `content` attribute of every `meta[name="theme-color"]` element in the document.
- Test 1 — with two `theme-color` tags (light and dark `prefers-color-scheme` media variants) pre-seeded in `document.head`:
  - After mounting, both tags equal `light.colors.surface`.
  - After `controller.change('dark')` and `nextTick()`, both tags equal `dark.colors.surface`.
- Test 2 — with no `theme-color` tag on the page, mounting leaves `contents()` as an empty array (no tags are created).
- `afterEach` — empties `document.head` and clears `controller`.

## Relationships
- Tests `useThemeColorMeta` and consumes the theme definitions from the app's Vuetify theme file.
- The listed neighbour, `tests/unit/scripts/pairing/spec-identity.spec.ts`, is not imported or referenced here. Any connection is through the project's test layout or tooling, not through code in this file.

## Notes
- Both pre-seeded tags start as `#000000`, so the assertions confirm that the composable overwrote them.
- The tests mount the real Vuetify theme rather than mocking it, so the expected colours come directly from the theme file.
- Each test unmounts its wrapper explicitly. The `controller` variable is shared module state, reset after each test.
