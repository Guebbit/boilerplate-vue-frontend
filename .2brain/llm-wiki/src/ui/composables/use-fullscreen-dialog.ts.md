---
source: src/ui/composables/use-fullscreen-dialog.ts
source_sha256: 202fbe7fd5f89ff958347ac91db49afc1016c82abe4f2217876c783cd0b9ef0f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:26:43.758115+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-fullscreen-dialog.ts

## Purpose
Provides a single shared flag that tells a dialog whether to go fullscreen. On a phone, a fixed `max-width` dialog would cramp its fields or letterbox a confirmation. A dialog binds `:fullscreen="fullscreen"` and never reads the breakpoint itself.

## Key elements
- `useFullscreenDialog(): Ref<boolean>` is a composable that returns Vuetify's `useDisplay().mobile` ref. The value is true below the `sm` breakpoint and updates as the viewport changes. Bind it to `v-dialog`'s `:fullscreen`.

## Relationships
- It depends only on `vuetify` (`useDisplay`) and the `Ref` type from `vue`.
- The dependency graph lists no neighbors. The module doc says every dialog in the app is meant to use it, but no consuming files are listed here.

## Notes
- The composable is a thin wrapper that returns Vuetify's own `mobile` ref and adds no logic. To change the fullscreen threshold or rule for all dialogs, edit this file.
- Like other Vuetify composables, call it during component `setup`.
