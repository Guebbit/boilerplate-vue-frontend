---
source: scripts/design-policy.ts
source_sha256: a7c3a3181cd87ad9ff13cf1687ca0803feec2f69ee5de9f263696a5f9ea41e02
context_sha256: 1270a4e0f537427928c883ae5eaa1792aa6b652597043edf3290cc27bc2028ad
generated_at: 2026-12-14T09:33:11.843824+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/design-policy.ts

## Purpose
The single file holding the knobs for the project's design lint rules. It is pure data (it imports only the theme's colour maps from `src/ui/vuetify/theme`), so ESLint config, the `local/*` design rules, the CSS audit and the design specs can all load it without a browser. The meaning of each knob and how to change one is documented in `docs/understand/design-system.md`.

## Key elements
- `DesignSeverity` – type `'error' | 'off'`. Every design check is set to `error`, since CI's `--max-warnings 0` would escalate warnings anyway.
- `themeColorNames()` – returns the set of colour names a template may use, derived from the theme. It combines the light theme's keys, Vuetify's default colours, `-lighten-N`/`-darken-N` variants for each variation family, and `on-*` text colours for all of them.
- `AmbiguousUtility` – interface (`pattern`, `restrict`, `message`) for class names that both Vuetify and Tailwind generate with different meanings.
- `RestrictedClass` – interface (`pattern`, `message`) for a class pattern the lint refuses.
- `DESIGN_POLICY` – the main `as const` object:
  - `rootFontSize` (16): rem-to-px conversion for the canonicaliser.
  - `colorKeywords`: `transparent`, `currentcolor` and `inherit` pass the colour-literal check.
  - `severity`: per-check level (canonical, conflicting, deprecated, duplicate, hoverOnly, mobileStrategy, restricted, themeToken and unknown classes).
  - `vuetifyOwnedClasses`: Vuetify-generated classes that are allowed, currently `elevation-N`.
  - `ambiguousUtilities`: a measured list of collisions (`w-25`…`w-100`, `h-screen`, `order-first/last`, `align-baseline`, `text-wrap`, `bg-black/white/transparent`). Only the last entry is `restrict: false`.
  - `restrictedClasses`: refused patterns (`vh` units, `white`/`black` colours, z-index of 100 or more, hover-only cues, `transition-all`, `outline-none/0`, and a catch-all for arbitrary `[...]` values).
  - `mobileStrategy`: tag and binding names for `local/mobile-strategy` (`v-dialog` with `fullscreen`, data-table tags, the sole allowed owner `src/ui/organisms/DataTable.vue`, `v-table`, `focusable-scroll`).
  - `cssInvasiveness`: thresholds for the CSS audit (`localZIndexMax: 9`, disallowed unit `vh`).
  - `tailwindEntryPoint`: `src/styles/main.css`.
  - `colorProps`: Vuetify props that take a theme colour (`color`, `bg-color`, `base-color`, and others).
- `CSS_NAMED_COLORS` – `ReadonlySet` of lower-case CSS Color Module Level 4 named colours. A string that exactly matches one is treated as a colour literal.

## Relationships
- `src/ui/vuetify/theme.ts` – source of `light`, `variations`, `VARIATION_FAMILIES` and `VUETIFY_DEFAULT_COLORS`, which `themeColorNames()` is built from.
- `eslint.config.ts` – consumes the policy via `scripts/eslint/design-config.ts`.
- `scripts/eslint/design-config.ts`, `scripts/eslint/mobile-strategy.ts`, `scripts/eslint/theme-token.ts` – the lint wiring and `local/*` rules that read these values (for example, `mobileStrategy` for `local/mobile-strategy`, and colour names and props for the theme-token rule).
- `scripts/audit/css-invasive/scan.ts` – the audit that uses the `cssInvasiveness` thresholds.
- `tests/cross-cutting/design-tokens.spec.ts` – compares `themeColorNames()` with the set Vuetify itself computes, so a Vuetify upgrade that changes generated colours fails there.
- `tests/cross-cutting/utility-collisions.spec.ts` – computes the real set of colliding utilities and holds `ambiguousUtilities` to it.

## Notes
- In `restrictedClasses`, the first match wins. Specific refusals must come before the general arbitrary-value pattern (`\[`).
- The `pattern` strings are regular expressions held as strings. `ambiguousUtilities` patterns are anchored and run over the bare class name. `restrictedClasses` patterns run over the class as written, variants included.
- A genuine one-off is exempted with `eslint-disable-next-line better-tailwindcss/no-restricted-classes -- <why>`. A new `@theme` token in `main.css` becomes a legitimate class without any change here.
- Radius names are deliberately not in `ambiguousUtilities`, because `main.css` gives Tailwind's radius scale Vuetify's values.
- Tailwind's shadow namespace is wiped, so `elevation-N` is the only theme-following way to get a shadow.
- The `ambiguousUtilities` list reflects the last measurement of Vuetify's utilities and has to be kept in step with the collisions spec.
