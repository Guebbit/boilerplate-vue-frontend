---
source: scripts/design-policy.ts
source_sha256: a7c3a3181cd87ad9ff13cf1687ca0803feec2f69ee5de9f263696a5f9ea41e02
context_sha256: 1270a4e0f537427928c883ae5eaa1792aa6b652597043edf3290cc27bc2028ad
generated_at: 2026-12-14T07:45:29.777825+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/design-policy.ts

## Purpose
Single source of truth for the design lint rules' tunable settings. It is pure data: it imports only the theme's colour maps from `src/ui/vuetify/theme`, so ESLint config, the `local/*` design rules, the CSS audit and the design specs can all load it without a browser. It is a sibling of `module-manifest.ts`, and per its header, `docs/understand/design-system.md` explains what each knob means and how to change one.

## Key elements
- `DesignSeverity` – type `'error' | 'off'`. Every check is set to `'error'`, since `--max-warnings 0` turns warnings into errors in CI anyway.
- `themeColorNames()` – builds the set of colour names a template may use, derived from the theme. It combines the light theme's declared keys, `VUETIFY_DEFAULT_COLORS`, `-lighten-N`/`-darken-N` variants for each of `VARIATION_FAMILIES`, and an `on-*` variant of each.
- `AmbiguousUtility` – interface (`pattern`, `restrict`, `message`) for class names that both Vuetify and Tailwind generate with different meanings.
- `RestrictedClass` – interface (`pattern`, `message`) for a class pattern the lint refuses.
- `DESIGN_POLICY` – the main `as const` object:
  - `rootFontSize` (16), used for rem-to-px canonicalisation.
  - `colorKeywords`: `transparent`, `currentcolor`, `inherit`.
  - `severity`: one entry per check (canonical, conflicting, deprecated, duplicate, hover-only, mobile strategy, restricted, theme token and unknown classes).
  - `vuetifyOwnedClasses`: currently only `elevation-N`.
  - `ambiguousUtilities`: `w-`/`h-` percentages, `h-screen`, `order-first`/`order-last`, `align-baseline`, `text-wrap` and `bg-black`/`bg-white`/`bg-transparent`. The last entry is `restrict: false`.
  - `restrictedClasses`: `vh` arbitrary values, `white`/`black` colour utilities, z-index of 100 or more, `hover:` visibility cues, `transition-all`, `outline-none`/`outline-0`, and a catch-all for any arbitrary `[...]` value.
  - `mobileStrategy`: tag and binding names for dialogs and tables, the `tableOwner` file `src/ui/organisms/DataTable.vue`, `v-table` and the `focusable-scroll` directive.
  - `cssInvasiveness`: `localZIndexMax` (9) and `disallowedUnits` (`vh`).
  - `tailwindEntryPoint`: `src/styles/main.css`.
  - `colorProps`: Vuetify props that take a theme colour, such as `color`, `bg-color` and `icon-color`.
- `CSS_NAMED_COLORS` – `ReadonlySet` of the CSS Color Level 4 named colours in lower case. A string that exactly matches one is treated as a colour literal.

## Relationships
- `src/ui/vuetify/theme.ts` – supplies `light`, `variations`, `VARIATION_FAMILIES` and `VUETIFY_DEFAULT_COLORS`, which `themeColorNames()` uses.
- `scripts/eslint/design-config.ts` – the route by which `eslint.config.ts` reads this policy.
- `eslint.config.ts` – consumes the policy indirectly through `design-config.ts`.
- `scripts/eslint/mobile-strategy.ts` and `scripts/eslint/theme-token.ts` – the `local/*` rules that implement the mobile-strategy and theme-token checks. The `mobileStrategy` and `colorProps`/`themeColorNames` settings feed them.
- `scripts/audit/css-invasive/scan.ts` – takes its thresholds from `cssInvasiveness`.
- `tests/cross-cutting/design-tokens.spec.ts` – compares `themeColorNames()` with the set Vuetify itself computes.
- `tests/cross-cutting/utility-collisions.spec.ts` – computes the real set of colliding utilities and holds `ambiguousUtilities` to it.

## Notes
- `restrictedClasses` is first-match-wins, so specific refusals must come before the catch-all `\[` pattern.
- `restrictedClasses` patterns match the class as written, with variants such as `md:` or `hover:`. `ambiguousUtilities` patterns are anchored and match the bare class name without variants.
- An `ambiguousUtilities` entry with `restrict: false` is allowed, not refused. For `bg-black`/`bg-white`, `restrictedClasses` refuses them separately as theme-blind colours.
- A genuine one-off exception takes `eslint-disable-next-line better-tailwindcss/no-restricted-classes -- <why>`.
- `themeColorNames()` is derived from the theme, not hand-listed, so a Vuetify upgrade that changes generated colours is caught by the design-tokens spec rather than as false lint findings.
