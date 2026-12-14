---
source: src/ui/vuetify/breakpoints.ts
source_sha256: 3142f8d4bca147a3b8979dc071c9bd38d76d3bf3411faa4719b3df3083a74dc4
context_sha256: a4482d08af1691e94478124df9b1f8e021e7f21b35e486296256b33082dd632e
generated_at: 2026-12-14T08:36:40.008942+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/vuetify/breakpoints.ts

## Purpose
Single home for display configuration: the breakpoint thresholds and the width under which Vuetify treats a screen as "mobile". The thresholds are meant to line up with Tailwind's, so `useDisplay()`, `VRow`/`VCol` and Tailwind's `sm:`/`md:`/`lg:` prefixes all switch layout at the same widths. Vuetify's own defaults don't line up with Tailwind's, hence the override.

## Key elements
- `BREAKPOINTS` — lower edge of each band in CSS px: `xs` 0, `sm` 600, `md` 960, `lg` 1280, `xl` 1920, `xxl` 2560 (`as const`).
- `MOBILE_BREAKPOINT` — `'sm'`. `useDisplay().mobile` is true below this band's edge (a phone, not a laptop). Vuetify's default is `lg`, which would put 1024 px tablets and small laptops on the phone layout (fullscreen dialogs, touch-sized row buttons).
- `display` — the `{ mobileBreakpoint, thresholds }` object handed to `createVuetify`.

## Relationships
- `src/ui/vuetify/index.ts` — the Vuetify setup; per the file's doc comment, `display` is the block passed to `createVuetify`.
- `tests/support/e2e/a11y-sweep.ts` and `tests/support/e2e/sweep-state.ts` — listed as graph neighbors; the file content shows no direct interaction, so the exact use of these exports isn't visible here.

## Notes
- The doc comment states that the thresholds mirror Tailwind's, so changes here should be kept consistent with the Tailwind configuration.
- The doc comment says the e2e layout matrix puts one viewport in each band, so changing a threshold may require updating that matrix.
