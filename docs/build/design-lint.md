---
type: reference
audience: [developer]
---

# Design Lint

The static half of the design checks: ESLint and Vitest read the **source** and fail an edit that
leaves the design system. It never sees a rendered page, so it cannot tell you a screen looks
wrong. Why the rules exist, and who owns which token: [Design System](../understand/design-system.md).

## What it reads

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 40, 'rankSpacing': 55}}}%%
flowchart LR
    subgraph Truth["Read live, edited by people"]
        CSS["src/styles/main.css<br/>@theme tokens"]
        Theme["src/ui/vuetify/theme.ts<br/>colours"]
        Policy["scripts/design-policy.ts<br/>severities · thresholds"]
    end

    subgraph Lint["ESLint — editor, commit hook, CI"]
        BTW["better-tailwindcss<br/>canonical · conflicts · unknown · restricted"]
        Local["local/* rules<br/>theme-token · mobile-strategy · no-hover-only<br/>template-directive-description"]
    end

    subgraph Specs["Vitest — commit hook, CI"]
        Tok["design-tokens.spec<br/>CSS colours · aliases · breakpoints · boot surfaces"]
        Col["utility-collisions.spec<br/>Vuetify vs Tailwind names"]
        Cfg["design-lint-config.spec<br/>the Tailwind rules, run for real"]
        Inv["css-invasiveness.spec<br/>Vuetify internals · z-index · native title<br/>a pure gate: no hit, or a reasoned css-allow"]
    end

    CSS -->|entryPoint| BTW
    CSS --> Tok
    CSS --> Col
    CSS --> Inv
    Styles["SFC style blocks + src/styles<br/>the app's own classes"] -->|ignore list| BTW
    Theme --> Local
    Theme --> Tok
    Policy --> BTW
    Policy --> Local
    Policy --> Col
    Policy --> Inv
    Hatch["one-off: eslint-disable … -- reason"] -.->|"unused or no reason = error"| Lint

    classDef src fill:#dbeafe,stroke:#2563eb,color:#111827;
    classDef lint fill:#dcfce7,stroke:#16a34a,color:#111827;
    classDef spec fill:#fce7f3,stroke:#db2777,color:#111827;
    class CSS,Theme,Policy,Styles src;
    class BTW,Local lint;
    class Tok,Col,Cfg,Inv spec;
```

Four things are read live, never listed by hand:

1. **Tailwind tokens.** The plugin loads `src/styles/main.css`, so a variable added to `@theme` is a
   valid class at once, and the canonicaliser rewrites an existing arbitrary value that equals it.
2. **Vuetify colours.** `src/ui/vuetify/theme.ts` is plain data, imported by the policy, the rule
   and the specs.
3. **The app's own classes.** `scripts/eslint/stylesheet-classes.ts` reads `src/styles/*.css` and
   every SFC `<style>` block. A global class is valid in any file; a scoped class only in its own
   SFC, because its CSS reaches nowhere else.
4. **Vuetify's generated names.** `primary-darken-1`, `on-surface-variant` and the rest are derived
   from the theme; a spec compares the derivation with what Vuetify computes.

## The rules

| Rule                                                   | What it flags                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Autofix       |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------- |
| `better-tailwindcss/enforce-canonical-classes`         | A class with a shorter or canonical spelling: `h-12 w-12` → `size-12`, `max-w-[1280px]` → `max-w-7xl`                                                                                                                                                                                                                                                                                                                                                                                                                    | yes           |
| `better-tailwindcss/no-conflicting-classes`            | Two classes that set the same property                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | no            |
| `better-tailwindcss/no-duplicate-classes`              | The same class twice                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | yes           |
| `better-tailwindcss/no-deprecated-classes`             | A Tailwind v3 spelling: a bare `rounded` → `rounded-md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | yes           |
| `better-tailwindcss/no-unknown-classes`                | A class no stylesheet defines: a wiped palette, shadow or radius name, a Vuetify utility, a typo                                                                                                                                                                                                                                                                                                                                                                                                                         | no            |
| `better-tailwindcss/no-restricted-classes`             | An arbitrary value (`w-[13px]`), `vh`, theme-blind `white`/`black`, a bare z-index of 100+, a hover-only cue, an ambiguous Vuetify/Tailwind name                                                                                                                                                                                                                                                                                                                                                                         | no            |
| `local/mobile-strategy`                                | A `v-dialog` without `fullscreen`, a Vuetify data table outside `DataTable.vue`, an unnamed `v-table` scroll region                                                                                                                                                                                                                                                                                                                                                                                                      | no            |
| `local/no-hover-only`                                  | A hover handler with no click, `open-on-hover` with no `open-on-click`, a gesture-only handler, a `title` on clipped text                                                                                                                                                                                                                                                                                                                                                                                                | no            |
| `local/field-autofill`                                 | A text field with no `autocomplete` or `name`; an `email` or `tel` token without its `type`; `one-time-code` without `inputmode="numeric"`; an email, username or code field without `spellcheck="false"`                                                                                                                                                                                                                                                                                                                | no (suggests) |
| `local/no-number-input`                                | `type="number"`: use `type="text" inputmode="numeric"`. `v-number-input` is allowed: Vuetify renders it as a text field with `inputmode="decimal"`                                                                                                                                                                                                                                                                                                                                                                       | no (suggests) |
| `local/submit-button`                                  | A `v-btn` or `button` whose `:disabled` reads `isValid`. A spinner is optional; greying while sending or while nothing changed (`!isDirty`) is allowed                                                                                                                                                                                                                                                                                                                                                                   | no            |
| `local/navigation-is-a-link`                           | An `@click` whose handler only calls `router.push` or `router.replace`: use `:to`                                                                                                                                                                                                                                                                                                                                                                                                                                        | no (suggests) |
| `local/img-dimensions`                                 | An `<img>` without `width` and `height`; a `<v-img>` with no `aspect-ratio` and not both                                                                                                                                                                                                                                                                                                                                                                                                                                 | no            |
| `vue/no-restricted-v-on`                               | `@paste.prevent`: never block paste                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | no            |
| `vue/no-restricted-html-elements`                      | A native `<select>`: use `v-select`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | no            |
| `no-restricted-syntax` (layout reads)                  | `getBoundingClientRect`, `getComputedStyle` or an `offset*`, `client*`, `scroll*` read inside `computed()`                                                                                                                                                                                                                                                                                                                                                                                                               | no            |
| `no-restricted-properties`, `vue/no-restricted-syntax` | `Intl.DateTimeFormat`, `NumberFormat`, `RelativeTimeFormat`, `ListFormat`, `DurationFormat`, `DisplayNames` and `toLocaleString`, `toLocaleDateString`, `toLocaleTimeString`, `toFixed`, `toPrecision`, outside the three doors                                                                                                                                                                                                                                                                                          | no            |
| `better-tailwindcss/no-restricted-classes`             | also `transition-all`, `outline-none`, `outline-0`                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | no            |
| the Vue style guide, priority B and C                  | 17 rules of `eslint-plugin-vue`, Prettier owning layout. Autofixed (9): `attribute-hyphenation`, `component-definition-name-casing`, `html-end-tags`, `v-bind-style`, `v-on-event-hyphenation`, `v-on-style`, `v-slot-style`, `attributes-order`, `this-in-template`. Report only (8): `no-template-shadow`, `one-component-per-file`, `prop-name-casing`, `require-explicit-emits`, `require-prop-types`, `no-lone-template`, `no-multiple-slot-args`, `no-required-prop-with-default` (its fix is an option, off here) | 9 of 17       |
| `vue/no-static-inline-styles`                          | A static `style="…"`; a bound `:style` is allowed                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | no            |
| `local/theme-token`                                    | A colour literal, an unknown `--v-theme-*`, or a Vuetify colour prop that is not a theme colour                                                                                                                                                                                                                                                                                                                                                                                                                          | no            |
| `local/template-directive-description`                 | A template `<!-- eslint-disable -->` with no ` -- reason`                                                                                                                                                                                                                                                                                                                                                                                                                                                                | no            |
| `vue/comment-directive` (unused reporting)             | A template disable that silences nothing                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | no            |
| `linterOptions.reportUnusedDisableDirectives`          | A script disable that silences nothing                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | no            |

Stylistic Tailwind rules (class order, line wrapping, variable syntax) are deliberately off: they
are formatting, not design.

Strings inside a hoisted class map are reached too: a top-level `const FOO_CLASSES = {…} as const`
is read by name. A class map built inside `computed(() => ({…})[key])` is invisible to the plugin,
so keep them at the top level.

## The UI guidelines

The rows of the table from `local/field-autofill` to the Vue style guide come from the UI-guidelines group: Vercel's Web
Interface Guidelines (cited as `WIG:<line>`), GOV.UK and the Vue style guide. Each `local/*` rule
names its source in its own `@module` header. The register of every check of the group, what a
rule, a spec, a sweep or an audit gates, is `scripts/audit/ui-guidelines/register.yaml`; the
audit that judges the rest is [`audit-ui-guidelines`](./ai-auditing.md).

### The frozen list

A new `local/*` rule found hits in code nobody is fixing in this change. They are **frozen** in
`eslint-suppressions.json` (ESLint's own bulk suppressions): a new hit fails, an old one waits for
the fix pass, and the list can only shrink.

- `npm run lint` is strict: it never prunes, and a suppression that no longer matches fails.
- `lint:fix` and the lint-staged ESLint task on staged `*.ts`/`*.vue` files run with `--prune-suppressions`, so a fixed hit leaves
  the file in the same commit. The second lint-staged task (a staged design source lints all of `src/`) does not prune: it only checks.
- The file is in `.prettierignore`: ESLint writes two spaces, Prettier four.
- Only the five `local/*` rules of the group are ever frozen. A shared rule id
  (`no-restricted-syntax`, `no-restricted-properties`, `better-tailwindcss/no-restricted-classes`)
  is never frozen: one id would freeze every future ban under it. A hit there takes a reasoned
  `eslint-disable-next-line <rule> -- <why>`.
- The new `local/*` rules suggest, they never autofix: `eslint --fix` in lint-staged would
  otherwise rewrite frozen hits in every file someone touches.
- `tests/cross-cutting/eslint-suppressions.spec.ts` guards the file: every rule on its list, every
  path real, each rule's total under a ceiling. Lower a ceiling when convenient; never raise one.
- In VS Code a frozen hit still shows as an error unless `eslint.bulkSuppression.enable` is on.

### The locale-format ban

Dates, numbers, lists and units are formatted by `src/infrastructure/utils/formatters.ts`,
`money.ts` and `src/i18n/**`: the doors. Everywhere else the `Intl` formatters and `toFixed` are
refused. A machine format (a chart source, a `YYYY-MM-DD` input value) takes a reasoned disable.
`Collator`, `Segmenter`, `PluralRules` and `Locale` format nothing and are allowed. Tests are out of
scope.

### The glued-translation ban

A sentence is one message. `t('a') + x` and `` `${t('a')}: ${x}` `` fix the order and the
punctuation in code, where a translator cannot move them. The ban is `no-restricted-syntax` in
scripts and `vue/no-restricted-syntax` in templates, from `bannedGluedTranslations` in
`scripts/eslint/ui-guidelines-config.ts`. The fix is one message with named arguments; a
translated piece may be one of them (`t('a.line', { reason: t('a.reason') })`).

## The invasive-CSS scan

One scanner, `scripts/audit/css-invasive/scan.ts`, holds every check on CSS that overrides
Vuetify or Tailwind instead of using them. It reads three things:

- the CSS: `main.css`, every SFC `<style>`, the `index.html` splash;
- the SFC templates;
- the shipped scripts under `src/`.

The template checks live there too, not in ESLint, so every check shares one gate. An ESLint
error cannot be frozen without a disable on each known line.

| Check                              | Refuses                                                                                                   |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `vuetify-internal`                 | A selector naming a `.v-*` class, or a `:deep()` that reaches a bare element (`td`, `input::placeholder`) |
| `deep`                             | `:deep()`, `::v-deep`, `>>>`                                                                              |
| `vuetify-variable`                 | A declaration, or a class token (`[--v-x:1]`), that sets a `--v-*` property                               |
| `z-index`                          | A `z-index` that is not `var(--z-index-*)` and not -1…9                                                   |
| `utility-redefinition`             | A selector on a class Tailwind generates (`.opacity-0`)                                                   |
| `unit-disallowed-list`             | A `vh` length (use `dvh`: the mobile address bar moves the viewport)                                      |
| `vuetify-arbitrary-variant`        | An arbitrary variant into a Vuetify class (`[&_.v-field]:`)                                               |
| `native-title`                     | A native `title` (an HTML tag, or a Vuetify tag without a `title` prop)                                   |
| `touch-size-utility`               | `min-h-11` / `min-w-11` on a `v-*` tag (use `useTouchTarget()` or a touch size composable)                |
| `vuetify-root-override`            | A scoped rule on a class set on a `v-*` tag that declares a real property (custom properties are fine)    |
| `vuetify-unknown-class`            | A `.v-*` class in a selector or a script string that the installed Vuetify does not ship                  |
| `vuetify-dom-query`                | Any string literal in a script that names a Vuetify class (`.v-x`)                                        |
| `stale-allowance`, `bad-allowance` | A `css-allow` that covers nothing, or has no reason, an unknown check, or two Vuetify parts               |

### The gate

```mermaid
flowchart LR
    Scan["scan.ts<br/>every hit"] --> Cmp{"any hit left?"}
    Allow["css-allow <check> -- <why><br/>one node, one check"] -.->|"covers"| Cmp
    Cmp -->|"yes"| Fail["the spec fails<br/>fix it, or css-allow it"]
    Cmp -->|"no"| Pass["pass"]
```

- The gate is pure: the app has no hit. `css-allow` is the only way out, and it needs a reason.
- An allowance that covers nothing is a finding of its own (`stale-allowance`).
- The judgement calls the scanner cannot make are an audit skill:
  `scripts/audit/css-invasive/SKILL.md`.

## The knobs

All in `scripts/design-policy.ts`.

| Field                 | What it sets                                                                            |
| --------------------- | --------------------------------------------------------------------------------------- |
| `severity`            | Per check: `'error'` or `'off'`. A warning would only be an error in CI anyway          |
| `rootFontSize`        | Rem to pixels for the canonicaliser (16)                                                |
| `restrictedClasses`   | The refused class patterns, each with its message and way out                           |
| `ambiguousUtilities`  | The names both libraries generate with different meanings; `restrict: true` refuses one |
| `vuetifyOwnedClasses` | Vuetify classes a template may use by name (`elevation-N`)                              |
| `mobileStrategy`      | The dialog binding, the table owner file and the scroll directive                       |
| `tailwindEntryPoint`  | The stylesheet whose `@theme` the plugin reads                                          |
| `colorProps`          | The Vuetify props that take a theme colour                                              |
| `colorKeywords`       | Strings that name no fixed colour (`transparent`, `currentcolor`, `inherit`)            |
| `cssInvasiveness`     | The invasive-CSS thresholds: local z-index up to 9, the disallowed units                |
| `themeColorNames()`   | The colour names a template may use, derived from the theme                             |

## Commands

| Command             | What it does                                                                                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`      | Everything above, over the whole repo                                                                                                                                     |
| `npm run lint:fix`  | The same, applying the autofixes                                                                                                                                          |
| `npm run audit:css` | Every invasive-CSS hit: `file:line`, check, snippet, suggested fix, then the count per check. `-- --json` for a machine                                                   |
| the commit hook     | Lints the staged files. A staged design source (`main.css`, the policy, the rules, `theme.ts`) lints all of `src/`, so a removed token cannot pass locally and fail in CI |

## The specs

| Spec                                              | Guards                                                                                                                                          |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/cross-cutting/design-tokens.spec.ts`       | CSS colours, `var(--v-theme-*)` references, Tailwind aliases, media-query breakpoints, the derived names against Vuetify, and the boot surfaces |
| `tests/cross-cutting/utility-collisions.spec.ts`  | The real set of Vuetify/Tailwind name collisions equals `ambiguousUtilities`; no radius name collides; Tailwind scans `src/` only               |
| `tests/cross-cutting/css-invasiveness.spec.ts`    | The invasive-CSS gate: the app has no hit; each check fires on a sample; the `css-allow` grammar                                                |
| `tests/unit/scripts/design-lint-config.spec.ts`   | The plugin finds `main.css`, reaches a class map and a `*-class` prop; each refusal fires; an unused template disable fails                     |
| `tests/cross-cutting/eslint-suppressions.spec.ts` | The frozen list only names the group's rules, real files, and totals under their ceilings                                                       |
| `tests/cross-cutting/css-guidelines.spec.ts`      | The CSS of the guidelines: no `transition: all`, no layout property animated, no bare `:focus`, the heading and tap-highlight baseline          |
| `tests/cross-cutting/copy-style.spec.ts`          | Locale copy: `…`, straight quotes, loading labels, banned terms                                                                                 |
| `tests/unit/scripts/eslint/*.spec.ts`             | Each local rule and the stylesheet reader, with `RuleTester`                                                                                    |
| `tests/unit/ui/use-theme-color-meta.spec.ts`      | Switching the theme rewrites the browser's `theme-color` tags                                                                                   |

## Troubleshooting

- **"My new class is unknown / non-canonical."** The plugin reads `src/styles/main.css`. A token
  belongs in its `@theme`; if the lint cannot find the file, `design-lint-config.spec.ts` goes red first.
- **"`lint:fix` rewrote my value."** A token or a scale step equals it. That is the canonicaliser
  doing its job; keep the shorter class.
- **"A class is unknown but I wrote it in a `<style>`."** A scoped class is valid in its own file
  only. Use it there, or make the block unscoped if it is global.
- **"I need a value the scale does not have."** If two places need it, add a token (see
  [Adding a custom Tailwind token](../understand/design-system.md#adding-a-custom-tailwind-token)). For a true
  one-off: `<!-- eslint-disable-next-line better-tailwindcss/no-restricted-classes -- <why> -->`.
- **"I need a colour that is not in the theme."** Add it to `src/ui/vuetify/theme.ts` in both themes
  (a spec fails if the two disagree), then use its name.
- **"My CSS fails `tests/cross-cutting/css-invasiveness.spec.ts`."** `npm run audit:css` names the check and the fix.
  Go down the [order of resort](../understand/design-system.md#overriding-vuetify-the-order-of-resort):
  a prop, a `defaults` entry, a theme `variables` key, a public `--v-*` hook. Only then a
  `/* css-allow <check> -- <why> */` right before the rule.
- **"Which colour names exist?"** `themeColorNames()` in the policy; `ThemeColor` in `src/ui/types.ts`
  is the same set as a type.

## File map

| File                                                                                                                         | What it is                                                                                          |
| ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `scripts/design-policy.ts`                                                                                                   | The knobs and `themeColorNames()`                                                                   |
| `scripts/eslint/index.ts`                                                                                                    | The local rule plugin                                                                               |
| `scripts/eslint/design-config.ts`                                                                                            | The Tailwind rule blocks for `eslint.config.ts`                                                     |
| `scripts/eslint/theme-token.ts`                                                                                              | `local/theme-token`                                                                                 |
| `scripts/eslint/mobile-strategy.ts`                                                                                          | `local/mobile-strategy`                                                                             |
| `scripts/eslint/no-hover-only.ts`                                                                                            | `local/no-hover-only`                                                                               |
| `scripts/eslint/field-autofill.ts`, `no-number-input.ts`, `submit-button.ts`, `navigation-is-a-link.ts`, `img-dimensions.ts` | The UI-guideline rules, with `template-elements.ts` for what they read of a template                |
| `scripts/eslint/ui-guidelines-config.ts`                                                                                     | The configured rules of the group: paste, select, layout reads, the locale ban, the Vue style guide |
| `scripts/eslint/stylesheet-classes.ts`                                                                                       | Reads the app's own CSS classes for `no-unknown-classes`                                            |
| `scripts/eslint/template-directive-description.ts`                                                                           | `local/template-directive-description`                                                              |
| `scripts/css-sources.ts`                                                                                                     | Collects `main.css`, every SFC `<style>` and the splash CSS                                         |
| `scripts/tailwind-build.ts`                                                                                                  | Builds Tailwind classes from `main.css` without Vite                                                |
| `scripts/audit/css-invasive/scan.ts`                                                                                         | Every invasive-CSS check, CSS and template alike                                                    |
| `scripts/audit/css-invasive/report.ts`                                                                                       | `npm run audit:css`                                                                                 |
| `src/ui/vuetify/theme.ts`                                                                                                    | The colours, as data                                                                                |
| `src/ui/composables/use-theme-color-meta.ts`                                                                                 | Keeps the address-bar colour in step with the theme                                                 |
