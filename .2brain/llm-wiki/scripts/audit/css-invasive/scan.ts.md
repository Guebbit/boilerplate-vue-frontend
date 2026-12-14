---
source: scripts/audit/css-invasive/scan.ts
source_sha256: c24bbc11e313e996976b5810b9d49d0cbeef55960713f64b0317161364e0ce3d
context_sha256: e44d769acb07c73f0fc514728b8c7a5fe0083af73fc8ca6979591e2d121bb97f
generated_at: 2026-12-14T07:38:32.711997+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/css-invasive/scan.ts

## Purpose
The invasive-CSS scanner behind `npm run audit:css` and the css-invasiveness cross-cutting spec. It gathers every automated check in one module so they share a single gate and a single `css-allow` grammar. Three readers feed one list of findings: CSS (`main.css`, SFC `<style>` blocks, the `index.html` splash) parsed with PostCSS and postcss-selector-parser; SFC templates parsed with `vue/compiler-sfc`; and scripts under `src/`, read with the TypeScript compiler for their string literals. The template checks live here rather than in ESLint for the same reason. Background is in `docs/understand/design-system.md`.

## Key elements
- `CHECKS`: registry of every check by id, each with a `title` and a suggested `fix`. The ids are:
  - `vuetify-internal`
  - `deep`
  - `vuetify-variable`
  - `z-index`
  - `utility-redefinition`
  - `touch-size-utility`
  - `vuetify-root-override`
  - `unit-disallowed-list`
  - `vuetify-arbitrary-variant`
  - `native-title`
  - `vuetify-unknown-class`
  - `vuetify-dom-query`
  - `stale-allowance`
  - `bad-allowance`
- `CheckInfo` / `CheckId`: the shape of a check entry, and the union of check ids.
- `CssFinding`: one reported hit with `file`, `line`, `check`, `anchor`, `snippet` and `fix`. The `anchor` is a stable handle (selector, tag + class, call) that the ratchet uses as its key, never a line number.
- `RawHit` (internal): a finding plus a `target` node id (`file:line[:column]`), before allowances are applied.
- `Allowance` (internal): a parsed `css-allow` comment with its file, line, text, check, problem and covered target.
- `ALLOWANCE_GRAMMAR`: regex for `css-allow <check> -- <reason>`.
- `parseAllowance(file, line, raw, target)`: parses a comment starting with `css-allow`. It returns `undefined` for other comments. It sets `problem` when the grammar doesn't match or the check name is unknown.
- `hitOf`: builds a `RawHit`, defaulting `fix` to the check's own fix.
- `squash`: collapses whitespace so anchors survive reformatting.
- CSS helpers: `isDeep` (matches `:deep`, `::v-deep`, `:v-deep`), `compoundsOf`, `isBareElement`, `deepReachesElement`, `classesOf`, `usesDeep` (also matches the legacy `>>>` and `/deep/` combinators), `declarationsOf`, `declarationText`, `isAllowedZIndex`, `hasUnit`.
- `RuleContext` / `RuleCheck`: the per-rule check signature. It takes the rule, its parsed selectors and a context holding the CSS source and the set of Tailwind-generated utility class names.
- `KNOBS`: thresholds taken from the design policy's `cssInvasiveness` section.

## Relationships
- Imports `cssSources`, `documentCssSources`, `insideTheme`, `readRoot`, `ROOT`, `vueFiles` and the `CssSource` type from `scripts/css-sources.ts` to enumerate and read the CSS and Vue inputs.
- Imports `DESIGN_POLICY` from `scripts/design-policy.ts` and reads its `cssInvasiveness` section as `KNOBS`. `isAllowedZIndex` uses its `localZIndexMax`.
- Imports `tailwindBuilder` from `scripts/tailwind-build.ts`. This is presumably how the set of generated utility class names for `utility-redefinition` is obtained, though that code is beyond the visible portion.
- `scripts/audit/css-invasive/report.ts` and `tests/cross-cutting/css-invasiveness.spec.ts` are graph neighbors, and the module header names the audit and the spec as its consumers. The visible portion shows `CHECKS`, `CssFinding` and `CheckId` exported for that purpose.
- `scripts/lighthouse/evaluate.ts` is a graph neighbor. No interaction is visible in the shown portion.

## Notes
- A `css-allow <check> -- <why>` comment immediately before a node covers that node for that one check only. An allowance that covers nothing is reported as `stale-allowance`. One without a known check, a reason or a single element is reported as `bad-allowance`.
- `isAllowedZIndex` accepts integers from -1 up to `localZIndexMax`, `var(--z-index-*)` tokens and CSS-wide keywords. Anything else counts as a `z-index` finding.
- `unit-disallowed-list` currently targets `vh`. `hasUnit` matches a number followed by exactly that unit, so `dvh` is not flagged.
- Check ids follow stylelint rule names where one exists.
