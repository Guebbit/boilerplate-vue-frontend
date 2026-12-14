---
source: src/ui/composables/use-fullscreen-dialog.ts
source_sha256: 202fbe7fd5f89ff958347ac91db49afc1016c82abe4f2217876c783cd0b9ef0f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:29:34.254818+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-fullscreen-dialog.ts

## Purpose
A single composable that tells a dialog whether it should fill the screen. On phones, dialogs go fullscreen instead of floating at a fixed `max-width`, which would cramp fields or letterbox a confirmation on a narrow screen. Dialogs bind the returned flag and never read the breakpoint themselves.

## Key elements
- `useFullscreenDialog(): Ref<boolean>` — returns Vuetify's `useDisplay().mobile` ref. It is true below the `sm` breakpoint and reactive to viewport changes. Bind it to `v-dialog` as `:fullscreen="fullscreen"`.

## Relationships
- Depends on `vuetify` (`useDisplay`) for the breakpoint state and on `vue` (`Ref` type only).
- No graph neighbors are listed. The intended consumers are the app's dialog components, which bind the returned ref to `v-dialog`.

## Notes
- The function returns Vuetify's own `mobile` ref and adds no logic. Changing the fullscreen rule for every dialog means changing it here.
- It uses Vuetify's `mobile` flag directly, so the cutoff follows Vuetify's display configuration. It is not defined in this file.
- It must be called in a component `setup` context, because `useDisplay` needs the Vuetify instance.
