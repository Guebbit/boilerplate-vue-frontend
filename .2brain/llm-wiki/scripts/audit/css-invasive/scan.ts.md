---
source: scripts/audit/css-invasive/scan.ts
source_sha256: c24bbc11e313e996976b5810b9d49d0cbeef55960713f64b0317161364e0ce3d
context_sha256: e44d769acb07c73f0fc514728b8c7a5fe0083af73fc8ca6979591e2d121bb97f
generated_at: 2026-12-14T09:26:16.740304+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/css-invasive/scan.ts

## Purpose
The invasive-CSS scanner behind `npm run audit:css` and the css-invasiveness cross-cutting spec. It gathers every automated check in one module so they share one gate, one `css-allow` grammar and one report. Three readers feed a single list of findings:
- **CSS** (`main.css`, SFC `<style>`, the `index.html` splash), parsed with PostCSS and postcss-selector-parser.
- **SFC templates**, parsed with `vue/compiler-sfc`.
- **Scripts under `src/`**, read with the TypeScript compiler for their string literals.

The template checks live here rather than in ESLint so they use the same allowance grammar and report.

## Key elements
- `CHECKS`: registry of every check id with a `title` and a `fix` (a `CheckInfo`). The ids are `vuetify-internal`, `deep`, `vuetify-variable`, `z-index`, `utility-redefinition`, `touch-size-utility`, `vuetify-root-override`, `unit-disallowed-list`, `vuetify-arbitrary-variant`, `native-title`, `vuetify-unknown-class`, `vuetify-dom-query`, `stale-allowance` and `bad-allowance`. Ids follow stylelint rule names where one exists.
- `CheckId`: the type of one check id, derived from `CHECKS`.
- `CssFinding`: the public finding shape (`file`, 1-based `line`, `check`, `anchor`, `snippet`, `fix`). `anchor` is a stable handle used as the ratchet's key, never a line number.
- `RawHit` (internal): a finding plus a `target` node id (`file:line[:column]`) that an allowance can name. It exists before allowances are applied.
- `Allowance` (internal): one parsed `css-allow` comment, with its `check`, `problem` and `target`.
- `Scan` (internal): what a reader returns for one file, as `hits` plus `allowances`.
- `ALLOWANCE_GRAMMAR`: the regex for `css-allow <check> -- <reason>`.
- `parseAllowance(file, line, raw, target)`: parses a comment that starts with `css-allow`. It returns `undefined` for other comments. It records a `problem` if the grammar doesn't match or the check is unknown.
- `hitOf`: builds a `RawHit`, defaulting `fix` to the check's own fix.
- `squash`: collapses whitespace so anchors survive reformatting.
- CSS helpers: `isDeep` (recognises `:deep`, `::v-deep`, `:v-deep`), `compoundsOf`, `isBareElement`, `deepReachesElement`, `classesOf`, `usesDeep` (also catches `>>>` and `/deep/`), `declarationsOf`, `declarationText`, `isAllowedZIndex`, and `hasUnit`.
- `RuleContext` / `RuleCheck`: the shape of a rule-level check. A check gets the rule, its parsed selectors and a context holding the `CssSource` and Tailwind-generated utility names. It returns the offending pieces, empty if the rule passes.
- `KNOBS`: `DESIGN_POLICY.cssInvasiveness`, the thresholds. For example, `localZIndexMax` caps allowed raw `z-index` values.

## Relationships
- Imports `cssSources`, `documentCssSources`, `insideTheme`, `readRoot`, `ROOT`, `vueFiles` and the `CssSource` type from `scripts/css-sources.ts`, to locate and read the files to scan.
- Reads `DESIGN_POLICY` from `scripts/design-policy.ts` for its thresholds.
- Imports `tailwindBuilder` from `scripts/tailwind-build.ts`. The visible part of the file doesn't show how it is used.
- Per the neighbor list, `scripts/audit/css-invasive/report.ts` and `tests/cross-cutting/css-invasiveness.spec.ts` are related to this file and consume its findings. `scripts/lighthouse/evaluate.ts` is also linked. The visible part of the file doesn't show how any of these three interact with it.

## Notes
- A `css-allow <check> -- <why>` comment right before a node covers that node for that one check only.
- An allowance that covers nothing (`stale-allowance`), or that lacks a known check, a reason or a single element (`bad-allowance`), is itself a finding.
- The `:deep()` handling counts `:deep()` arguments that name a bare element (a tag with no class, id or attribute) as reaching into a child's markup.
- `isAllowedZIndex` accepts `--z-index-*` tokens, CSS keywords, and integers from -1 up to `localZIndexMax`.
- Theory is documented in `docs/understand/design-system.md`.
