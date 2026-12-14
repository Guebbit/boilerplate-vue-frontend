---
source: tests/cross-cutting/css-invasiveness.spec.ts
source_sha256: 8e96cf4779440f6c5ca322eb25aa658e279ff1547f75c2545daf583e76f79021
context_sha256: fc19853529b43a98b9d91ec19cfd7ce706c9402d4cc28ce43a31a6cf97eb2437
generated_at: 2026-12-14T08:38:49.913598+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/css-invasiveness.spec.ts

## Purpose
A Vitest gate that keeps "invasive CSS" out of the app: CSS reaching into Vuetify internals, raw z-indexes, redefined utilities, native `title` tooltips, and scripts that query Vuetify's DOM. All detection logic lives in `scripts/audit/css-invasive/scan.ts`. This file asserts the app has zero findings, and that each check still fires on a minimal sample. `npm run audit:css` prints the same hits for a human.

## Key elements
- `CHECK_IDS`: every key of `CHECKS`, used to generate one "has no `<check>` hit" test per check.
- `sample(css)`: builds a synthetic scoped SFC `CssSource` (with a placeholder file name) for the CSS cases.
- `cssChecks`, `templateChecks`, `scripts`, `sfcChecks`: helpers that run `scanCss`, `scanTemplate` or `scanScript`, apply `applyAllowances`, and return the resulting check ids.
- `describe('invasive CSS, as a gate')`: runs `scanApp()` once in `beforeAll`. It checks the scan is non-vacuous (at least 3 CSS sources, at least 1 SFC, at least 1 document CSS source) and that each check has no hits. A failure message points at `/* css-allow <check> -- <why> */`.
- `describe('each CSS check fires on a sample')`: a table of samples for `vuetify-internal`, `deep`, `vuetify-unknown-class`, `vuetify-variable`, `z-index`, `utility-redefinition` and `unit-disallowed-list`. It also checks that clean CSS (e.g. `100dvh`, `var(--z-index-toast)`) yields no findings.
- `describe('each template and script check fires on a sample')`: covers `vuetify-arbitrary-variant`, `touch-size-utility`, `vuetify-variable`, `native-title`, `vuetify-root-override`, `vuetify-dom-query` and `vuetify-unknown-class`. It includes negative cases: `v-card title`, comments, and classes Vuetify ships.
- `describe('the css-allow grammar')`: an allowance covers one node for one named check only (next rule in CSS, next element in a template, next line in a script). An allowance with no reason, an unknown check, or two Vuetify parts yields `bad-allowance`. One with nothing to cover yields `stale-allowance`.

## Relationships
- `scripts/audit/css-invasive/scan.ts`: supplies `CHECKS`, `scanApp`, `scanCss`, `scanTemplate`, `scanScript`, `templateContext`, `applyAllowances` and the `CheckId` and `CssFinding` types. It is the code under test.
- `scripts/css-sources.ts`: supplies `cssSources`, `documentCssSources`, `vueFiles` and the `CssSource` type. These are used for the non-vacuity assertions and to shape the synthetic samples.

## Notes
- The gate is "pure": there is no baseline or ratchet. A new hit fails the test, and `css-allow <check> -- <why>` is the only escape.
- The sample cases exist so that a check which silently stops matching fails here instead of passing by finding nothing.
- The `vuetify-root-override` case expects the scoped rule `.when { white-space: normal }` to fire, but `.when { --x: 1 }` (which only feeds our own CSS) not to.
