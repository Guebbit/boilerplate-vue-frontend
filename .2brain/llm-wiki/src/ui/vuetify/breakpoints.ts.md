---
source: src/ui/vuetify/breakpoints.ts
source_sha256: 3142f8d4bca147a3b8979dc071c9bd38d76d3bf3411faa4719b3df3083a74dc4
context_sha256: a4482d08af1691e94478124df9b1f8e021e7f21b35e486296256b33082dd632e
generated_at: 2026-12-14T11:34:11.539930+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/vuetify/breakpoints.ts

## Purpose
Single home for display configuration: the breakpoint thresholds and the width below which Vuetify treats a screen as "mobile". The thresholds mirror Tailwind's (defined in `src/styles/main.css`), so `useDisplay()`, `VRow`/`VCol` and Tailwind's `sm:`/`md:`/`lg:` classes agree on where the layout changes.

## Key elements
- `BREAKPOINTS`: the lower edge of each band in CSS px (`xs` 0, `sm` 600, `md` 960, `lg` 1280, `xl` 1920, `xxl` 2560). It is `as const`. It replaces Vuetify's defaults, which don't line up with Tailwind's.
- `MOBILE_BREAKPOINT`: set to `'sm'`. `useDisplay().mobile` is true below this band's edge. Vuetify's default is `lg`, which would put 1024 px tablets and small laptops on the phone layout (fullscreen dialogs, touch-sized row buttons).
- `display`: the `{ mobileBreakpoint, thresholds }` block passed to `createVuetify`.

## Relationships
- `src/ui/vuetify/index.ts` is the Vuetify setup. Per the file's own doc comment, the `display` export is what gets handed to `createVuetify`.
- `tests/support/e2e/a11y-sweep.ts` and `tests/support/e2e/sweep-state.ts` are e2e support files linked to this module in the dependency graph. The file content doesn't show how they use it.

## Notes
- Changing a threshold here without changing Tailwind's in `src/styles/main.css` would make Vuetify and Tailwind disagree.
- The doc comment says the e2e layout matrix (`scripts/e2e/viewports.ts`) puts one viewport in each band.
- The reasoning behind the chosen sizes is in `docs/understand/design-system.md`.
