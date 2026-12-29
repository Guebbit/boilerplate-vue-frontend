---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/eslint/
files: 16
updated: 2026-12-25T00:06:20.610785+00:00
---

# scripts/eslint/

## Purpose

`scripts/eslint/` is the project-local ESLint plugin for the design system. It holds custom `local/*` rules and the flat-config blocks that enforce repo-specific UI conventions: Vue template accessibility and mobile rules, theme and Tailwind token use, and comment hygiene. The rules have only one consumer, so they live here instead of in a published plugin. Each rule has its own file so it can be unit-tested with `RuleTester` (see `tests/unit/scripts/eslint/`).

## Key parts

- **`index.ts`**: the plugin entry point. It collects every custom rule into one rule table.
- **Vue template UI rules** (built on Web Interface Guidelines, GOV.UK and similar sources):
  - `field-autofill.ts`: text fields must say what they are. It offers suggestions only and never autofixes.
  - `img-dimensions.ts`: images must reserve their box to avoid layout shift.
  - `mobile-strategy.ts`: components that need a phone strategy must carry one.
  - `navigation-is-a-link.ts`: flags `@click` handlers that only call `router.push` or `router.replace`.
  - `no-hover-only.ts`: flags hover-only or gesture-only interactions.
  - `no-number-input.ts`: forbids `type="number"`.
  - `submit-button.ts`: forbids disabling a button because the form is invalid.
  - `template-directive-description.ts`: requires a reason on `<!-- eslint-disable… -->` comments in templates.
- **`template-elements.ts`**: a shared helper that types `vue-eslint-parser` elements and attributes. It also provides one visitor hook that walks every template element.
- **Colour and class rules**:
  - `theme-token.ts`: every colour must be a named theme colour.
  - `stylesheet-classes.ts`: reads stylesheets under `src/` to find the app's own CSS classes. It separates global classes from classes scoped to one SFC, for the `no-unknown-classes` rule.
- **Code and comment rules**:
  - `max-depth-through-closures.ts`: counts block nesting through callbacks, which the built-in `max-depth` does not.
  - `comment-links.ts`: reports `.ts`/`.tsx` file references in comments that don't resolve to a real file.
- **Config builders** (flat-config blocks rather than custom rules):
  - `design-config.ts`: the Tailwind half of the design lint. It configures `eslint-plugin-better-tailwindcss` against the live `@theme` in `src/styles/main.css`.
  - `ui-guidelines-config.ts`: shared selectors, the Vue style guide, and a ban on hand-rolled locale formatting. It also exports two selector lists that other `src/**` blocks reuse.

## How it connects

- The config builders (`design-config.ts`, `ui-guidelines-config.ts`) export flat-config blocks that `eslint.config.ts` at the repository root consumes.
- `design-config.ts` and `theme-token.ts` take severities, the root font size and the valid theme colour names from `scripts/design-policy.ts` in the parent `scripts/` directory. The policy derives those names from `src/ui/vuetify/theme.ts`.
- `comment-links.ts` is the source-comment counterpart of the `docs/*.md` reference check in `scripts/docs/check-references.ts`.
- `design-config.ts` reads `src/styles/main.css` and `stylesheet-classes.ts` reads stylesheets under `src/`, so both follow the live styles with no hand-kept list.
- The paired backend uses the same layout in its own `scripts/eslint/`.

## Where to start

- `index.ts`: shows every rule that exists and how the plugin is assembled.
- `template-elements.ts`: the shared parser helpers that most Vue template rules build on. Read it before opening a rule such as `no-number-input.ts`, which is a good small example.

## Connected modules
```mermaid
flowchart LR
    m_scripts_eslint["scripts/eslint/"]
    m_scripts["scripts/<br/>26 files"]
    m_scripts_eslint --- m_scripts
    style m_scripts_eslint stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts|scripts/]]

## Files
- `scripts/eslint/comment-links.ts` — Defines an ESLint rule, `commentLinks`, that checks every comment in a file for `.ts`/`.tsx` file references and reports any that don't resolve to a real file. This stops renamed or deleted files from leaving comments that point at nothing. It is the source-comment counterpart of the `docs/*.md` reference check in `scripts/docs/check-references.ts`.
- `scripts/eslint/design-config.ts` — Builds the Tailwind half of the project's design lint as ESLint flat-config blocks for `eslint.config.ts`. It configures `eslint-plugin-better-tailwindcss` to read the live Tailwind `@theme` in `src/styles/main.css`. A token added there is therefore a valid class immediately, and arbitrary values that equal a token get rewritten to it. Severities and the root font size come from `scripts/design-policy.ts`.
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
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
