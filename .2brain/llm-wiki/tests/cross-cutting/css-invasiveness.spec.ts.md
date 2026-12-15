---
source: tests/cross-cutting/css-invasiveness.spec.ts
source_sha256: 89fbdde762b8aa01844bf3e87d55197775fd058f652b016fd64246b238a5e9d0
context_sha256: fc19853529b43a98b9d91ec19cfd7ce706c9402d4cc28ce43a31a6cf97eb2437
generated_at: 2026-12-14T11:36:57.104023+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/css-invasiveness.spec.ts

## Purpose
A Vitest gate that keeps invasive CSS out of the app. The covered patterns are CSS that reaches into Vuetify, raw z-indexes, redefined utilities, native `title` tooltips, and scripts that query Vuetify's DOM. The app must have zero hits for every check. A new hit fails the test unless it carries a `css-allow <check> -- <why>` comment. The checks themselves live in `scripts/audit/css-invasive/scan.ts`. `npm run audit:css` prints the same hits for a human.

## Key elements
- **`CHECK_IDS`**: the keys of `CHECKS`. The suite generates one "has no `%s` hit" test per check.
- **Sample helpers**:
  - `sample(css)` builds a synthetic scoped SFC `CssSource` with a made-up file name.
  - `cssChecks`, `templateChecks`, `scripts` and `sfcChecks` run the matching scanner and apply allowances. They return the check ids that fired.
- **`describe('invasive CSS, as a gate')`**:
  - Runs `scanApp()` once in `beforeAll`.
  - A non-vacuity test asserts that at least 3 CSS sources, more than 100 Vue files and at least 1 document CSS source are read.
  - A per-check test asserts that no findings exist. The failure message points to `npm run audit:css` or to adding an allowance.
- **`each CSS check fires on a sample`**:
  - Covers `vuetify-internal`, `deep`, `vuetify-unknown-class`, `vuetify-variable`, `z-index`, `utility-redefinition` and `unit-disallowed-list` (`100vh`).
  - A clean-CSS case expects no findings. It uses `z-index: 1`, `var(--z-index-toast)` and `100dvh`.
- **`each template and script check fires on a sample`**:
  - Covers `vuetify-arbitrary-variant`, `touch-size-utility`, `vuetify-variable` (in `class` and in `:class`) and `native-title`.
  - Covers `vuetify-root-override`, which fires only when a scoped rule restyles a Vuetify tag by its class. A rule that only sets a custom property does not trigger it.
  - Covers `vuetify-dom-query`, which fires on strings naming Vuetify classes and not on comments.
  - Covers `vuetify-unknown-class` in scripts. A class Vuetify ships, such as `.v-field`, does not trigger it.
  - A `title` prop on `v-card`, plus `w-full` and `bg-gradient` classes, passes.
- **`the css-allow grammar`**:
  - An allowance covers the next rule, element or line, for the named check only.
  - Malformed or unused allowances are findings themselves:
    - `bad-allowance`: no reason, an unknown check, or two Vuetify parts.
    - `stale-allowance`: nothing to cover.

## Relationships
- Imports `scanApp`, `scanCss`, `scanScript`, `scanTemplate`, `templateContext`, `applyAllowances`, `CHECKS` and the `CheckId` and `CssFinding` types from `scripts/audit/css-invasive/scan.ts`. That module holds the detection logic, and this spec only drives it.
- Imports `cssSources`, `documentCssSources`, `vueFiles` and the `CssSource` type from `scripts/css-sources.ts`. They are used for the non-vacuity assertions and for the shape of synthetic CSS samples.

## Notes
- Each check has two kinds of test: one that the app is clean, and one that a minimal sample triggers it. The second kind stops a check that quietly stopped matching from passing the ratchet by finding nothing.
- The allowance grammar is `css-allow <check> -- <why>`. The comment syntax follows the host: `/* */` in CSS, `<!-- -->` in templates and `//` in scripts.
