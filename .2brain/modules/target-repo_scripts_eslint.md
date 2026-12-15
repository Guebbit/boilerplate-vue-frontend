---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/eslint/
files: 16
updated: 2026-12-14T12:52:07.518068+00:00
---

# scripts/eslint/

## Purpose

`scripts/eslint/` is the project-local ESLint plugin and config for the design system. It holds custom `local/*` rules that encode conventions specific to this repo, such as UI guidelines, theme and accessibility rules, and comment hygiene. It also holds the flat-config blocks that wire up Tailwind and UI-guideline linting. The rules have one consumer, so they live here and not in a published plugin.

## Key parts

- **Plugin entry**
  - `index.ts` collects every custom rule into a single rule table.
  - Each rule has its own file so it can be unit-tested with `RuleTester` (see `tests/unit/scripts/eslint/`).
- **Vue template UI-guideline rules**, mostly based on Vercel Web Interface Guidelines (WIG) items:
  - `field-autofill.ts` flags text fields that don't say what they are (WIG:39/40/43/48). It only offers suggestions and never autofixes.
  - `img-dimensions.ts` flags images that don't reserve their box, which causes layout shift (WIG:80).
  - `navigation-is-a-link.ts` flags `@click` handlers that only call `router.push` or `router.replace` (WIG:19/98).
  - `no-hover-only.ts` flags interactions a phone or keyboard can't reach.
  - `no-number-input.ts` forbids `type="number"`.
  - `submit-button.ts` forbids disabling a button because the form is invalid.
  - `mobile-strategy.ts` checks that components needing a phone strategy carry one.
- **Template helpers and meta-rules**
  - `template-elements.ts` is the shared helper for the template rules. It types `vue-eslint-parser` elements and attributes, adds lookup helpers, and provides a visitor that walks every template element.
  - `template-directive-description.ts` requires a reason on every `<!-- eslint-disable… -->` in a template.
- **Theme and class rules**
  - `theme-token.ts` requires every colour to be a named theme colour.
  - `stylesheet-classes.ts` discovers the app's own CSS classes from the stylesheets under `src/`, so `no-unknown-classes` needs no hand-kept list. It tells global classes from SFC-scoped ones.
- **Code-structure and comment rules**
  - `max-depth-through-closures.ts` counts block nesting through callbacks, where the built-in `max-depth` resets inside each function.
  - `comment-links.ts` reports `.ts`/`.tsx` references in comments that don't resolve to a real file.
- **Config builders**
  - `design-config.ts` builds the Tailwind flat-config blocks using `eslint-plugin-better-tailwindcss`. It reads the `@theme` in `src/styles/main.css` live. Stylistic rules are left off on purpose.
  - `ui-guidelines-config.ts` holds the UI-guideline rules that are plain configuration. These are shared selectors, the Vue style guide, and a ban on hand-rolled locale formatting. It exports flat-config blocks and two selector lists that other `src/**` blocks reuse.

## How it connects

- **Repository root:** `eslint.config.ts` consumes the config builders (`design-config.ts`, `ui-guidelines-config.ts`) and registers the plugin from `index.ts`. It reads the Tailwind `@theme` in `src/styles/main.css`, and `stylesheet-classes.ts` reads the stylesheets under `src/`.
- **`scripts/`:**
  - `design-config.ts` takes its severities and root font size from `scripts/design-policy.ts`.
  - `theme-token.ts` takes its valid colour names from `scripts/design-policy.ts`, which derives them from `src/ui/vuetify/theme.ts`.
  - `comment-links.ts` is the source-comment counterpart of the docs reference check in `scripts/docs/check-references.ts`.
- **Backend:** the paired backend uses the same layout in its own `scripts/eslint/`.

## Where to start

- `index.ts` shows the full set of custom rules and how they are registered.
- `template-elements.ts` explains the shared template-walking helpers. Read it before a template rule such as `no-number-input.ts`, which is a good small example of a rule.

## Connected modules
```mermaid
flowchart LR
    m_scripts_eslint["scripts/eslint/"]
    m_scripts["scripts/<br/>27 files"]
    m_scripts_eslint --- m_scripts
    style m_scripts_eslint stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]]

## Files
- `scripts/eslint/comment-links.ts` — Defines an ESLint rule, `commentLinks`, that checks every comment in a file for `.ts`/`.tsx` file references and reports any that don't resolve to a real file. This stops renamed or deleted files from leaving comments that point at nothing. It is the source-comment counterpart of the `docs/*.md` reference check in `scripts/docs/check-references.ts`.
- `scripts/eslint/design-config.ts` — Builds the Tailwind half of the project's design lint as ESLint flat-config blocks for `eslint.config.ts`, using `eslint-plugin-better-tailwindcss`. It reads the Tailwind `@theme` in `src/styles/main.css` live, so a newly added token is a valid class at once and the canonicaliser can rewrite an equal arbitrary value into it. Severities and the root font size come from `scripts/design-policy.ts`. Stylistic rules (class order, line wrapping, variable syntax) are deliberately left off, since they are formatting rather than design.
- `scripts/eslint/field-autofill.ts` — Defines the custom ESLint rule `local/field-autofill`. It flags text fields in Vue templates that don't say what they are, so browsers and password managers can autofill them and mobile keyboards fit. It is based on Vercel Web Interface Guidelines items WIG:39, 40, 43 and 48. It only offers suggestions and never autofixes, because `eslint --fix` in lint-staged would otherwise rewrite frozen hits in every file someone touches.
- `scripts/eslint/img-dimensions.ts` — Defines the custom ESLint rule `local/img-dimensions`. It reports images that do not reserve their box before loading, so the page does not jump (layout shift). The rule is sourced from WIG:80 of the Vercel Web Interface Guidelines. It checks Vue template elements.
- `scripts/eslint/index.ts` — Entry point for the design system's project-local ESLint plugin. It collects every custom rule into a single rule table. The rules encode conventions specific to this repo and have only one consumer, so they live here instead of in a published plugin. Each rule has its own file so it can be unit-tested with `RuleTester` (see `tests/unit/scripts/eslint/`). The paired backend uses the same layout in its own `scripts/eslint/`.
- `scripts/eslint/max-depth-through-closures.ts` — A custom ESLint rule, `maxDepthThroughClosures`, that limits block nesting while counting *through* callbacks. ESLint's built-in `max-depth` resets to zero inside every function, so depth hidden in a `.then` callback or an arrow passed to `.map` goes unnoticed. This rule keeps counting across those closures and reports the first block that goes past the limit.
- `scripts/eslint/mobile-strategy.ts` — Defines the custom ESLint rule `local/mobile-strategy`, which checks Vue templates so that components needing a phone strategy actually carry one. It reads the template, reports at the element's line, and so a new offending dialog or table fails where it is written.
- `scripts/eslint/navigation-is-a-link.ts` — Defines the local ESLint rule `local/navigation-is-a-link`. It flags a Vue template `@click` handler whose only job is to call `router.push(…)` or `router.replace(…)`, because a link (`:to`) supports new tabs, Cmd/middle-click and showing the address, and a button does not. It is based on Vercel Web Interface Guidelines items WIG:19 and WIG:98.
- `scripts/eslint/no-hover-only.ts` — Defines the custom ESLint rule `local/no-hover-only`, which flags Vue template interactions that cannot be reached on a phone (no hover) or with a keyboard (no gesture). It covers hover handlers, `open-on-hover` menus, gesture-only actions, and native `title` tooltips on truncated text. Hover cues in Tailwind classes are left to the separate `no-restricted-classes` rule.
- `scripts/eslint/no-number-input.ts` — Defines the custom ESLint rule `local/no-number-input`, which forbids `type="number"` on form inputs in templates. Following GOV.UK guidance (and WIG:40), a number should be entered in a text field with a numeric keypad (`type="text" inputmode="numeric"`). Native `type="number"` scrolls its value on a mouse wheel, accepts `e`, and is announced badly by assistive tech.
- `scripts/eslint/stylesheet-classes.ts` — Discovers the app's own CSS classes by reading the stylesheets under `src/`, so the `no-unknown-classes` ESLint rule doesn't need a hand-maintained list. It separates classes by where their CSS actually reaches: global classes are valid in any file, while scoped classes are valid only in the SFC that defines them.
- `scripts/eslint/submit-button.ts` — Defines the custom ESLint rule `local/submit-button`, which forbids greying out a button because the form is invalid. A disabled Save gives no reason; a pressable one can show every error (and focus the first) on the first press. The header cites WIG:45/46, GOV.UK and Shopify Polaris as sources.
- `scripts/eslint/template-directive-description.ts` — Defines a custom ESLint rule, `template-directive-description`, that requires every `<!-- eslint-disable… -->` comment in a Vue template to give a reason. It exists because `@eslint-community/eslint-comments/require-description` only reads script comments, so a reason-less template disable would otherwise pass every other rule.
- `scripts/eslint/template-elements.ts` — Shared helper module for the UI-guideline ESLint rules that inspect Vue templates. It names the shapes of `vue-eslint-parser` elements and attributes, provides small lookup helpers over them, and exposes a single visitor hook that walks every template element. Each rule keeps its own checks; this file only describes what the parser produces.
- `scripts/eslint/theme-token.ts` — Defines the custom ESLint rule `local/theme-token`, which enforces that every colour in source is either a named theme colour or a reported finding. It works on the AST, so it reports at the exact line and in the editor, and it never mistakes comments for strings. The valid names come from `scripts/design-policy.ts`, which derives them from the theme the app actually runs on (`src/ui/vuetify/theme.ts`).
- `scripts/eslint/ui-guidelines-config.ts` — Holds the UI-guideline lint rules that are plain configuration rather than custom `local/*` rules: shared rule selectors, the Vue style guide, and a ban on hand-rolled locale formatting. It exports ESLint flat-config blocks plus two selector lists that other `src/**` blocks reuse. Shared rule ids (`no-restricted-syntax`, `no-restricted-properties`) are never frozen as suppressions. A hit takes a reasoned `eslint-disable-next-line`.

---
[[target-repo_INDEX|← target-repo index]]
