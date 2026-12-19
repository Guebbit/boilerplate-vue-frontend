---
source: scripts/audit/css-invasive/scan.ts
source_sha256: c24bbc11e313e996976b5810b9d49d0cbeef55960713f64b0317161364e0ce3d
context_sha256: 640d1bcd9e3fa9c987d8a0a1ba3513983ec5163128899ad12608510e6bd5cafd
generated_at: 2026-12-19T04:21:03.262839+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/css-invasive/scan.ts

## Purpose
The invasive-CSS scanner behind `npm run audit:css` and the css-invasiveness cross-cutting spec. It gathers every automated check into one module, so they all share one gate, one `css-allow` grammar and one report. Three readers feed a single list of findings:
- CSS (`main.css`, SFC `<style>` blocks, the `index.html` splash), parsed with PostCSS and postcss-selector-parser.
- SFC templates, parsed with `vue/compiler-sfc`.
- Scripts under `src/`, read with the TypeScript compiler for their string literals.

The template checks live here instead of in ESLint so they use the same allowance grammar and report. Background doc: `docs/understand/design-system.md`.

## Key elements
- `CheckInfo` / `CHECKS`: the registry of check ids, each with a `title` (what it refuses) and a `fix` (the suggested route out). Ids follow stylelint rule names where one exists. The checks are:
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
- `CheckId`: the union of the keys of `CHECKS`.
- `CssFinding`: one hit as the report and the ratchet see it (`file`, `line`, `check`, `anchor`, `snippet`, `fix`). The `anchor` is a stable handle used as the ratchet's key, never a line number.
- `RawHit`: a finding plus a `target` node id (`file:line[:column]`), before allowances apply. This is internal.
- `Allowance`: one parsed `css-allow` comment, with its `check`, `problem` and `target`. This is internal.
- `Scan`: what a reader returns for one file, holding `hits` and `allowances`. This is internal.
- `ALLOWANCE_GRAMMAR`: the regex for `css-allow <check> -- <reason>`.
- `parseAllowance(file, line, raw, target)`: parses a comment that starts with `css-allow`. It returns `undefined` for other comments. Otherwise it returns an allowance whose `problem` is set when the grammar doesn't match or the check is unknown.
- `hitOf`: builds a `RawHit`, defaulting `fix` to the check's own fix.
- `squash`: collapses whitespace so anchors survive reformatting.
- Selector helpers (`isDeep`, `compoundsOf`, `isBareElement`, `deepReachesElement`, `classesOf`, `usesDeep`): inspect parsed selectors. They recognise `:deep`, `::v-deep`, `:v-deep`, `>>>` and `/deep/`.
- `RuleContext` / `RuleCheck`: the shape of a rule-level check. A check receives the rule, its parsed selectors and a context holding the `CssSource` and the set of Tailwind-generated utility names. It returns the offending pieces.
- `declarationsOf`, `declarationText`, `isAllowedZIndex`, `hasUnit`: declaration helpers. `isAllowedZIndex` accepts `var(--z-index-*)`, CSS keywords, or an integer from -1 to the `localZIndexMax` knob.

## Relationships
- Imports `cssSources`, `documentCssSources`, `insideTheme`, `readRoot`, `ROOT`, `vueFiles` and `CssSource` from `scripts/css-sources.ts` to find and read the CSS and Vue sources.
- Imports `DESIGN_POLICY` from `scripts/design-policy.ts` and reads its `cssInvasiveness` section for the knobs, such as `localZIndexMax`.
- Imports `tailwindBuilder` from `scripts/tailwind-build.ts`. This is presumably how it learns which utility classes Tailwind generates, for `utility-redefinition`.
- Its findings feed `scripts/audit/css-invasive/report.ts` and `tests/cross-cutting/css-invasiveness.spec.ts`, which are the report and the gate the module header names. The visible portion doesn't show how `scripts/lighthouse/evaluate.ts`, `scripts/mutation/ci/merge.ts` or `tests/unit/scripts/mutation/ci/waves.spec.ts` relate to it.

## Notes
- An allowance is `css-allow <check> -- <why>` in a comment right before a node. It covers only that node and only that one check.
- An allowance that covers nothing becomes a `stale-allowance` finding. One with no reason, no known check, or more than a single target becomes a `bad-allowance` finding.
- The `fix` text for each check lists remedies in order of resort: prop, then defaults, then theme, then allowance.
- Findings are keyed by `anchor` (selector, tag plus class, or call) rather than line number, so the ratchet is stable when code shifts.
