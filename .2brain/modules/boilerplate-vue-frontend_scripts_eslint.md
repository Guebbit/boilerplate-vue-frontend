---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/eslint/
files: 16
updated: 2026-12-24T04:33:32.351141+00:00
---

# scripts/eslint/

## Purpose

`scripts/eslint/` is a project-local ESLint plugin plus config helpers that enforce this repo's design-system and UI conventions. The rules live in the repo, not in a published package, because they encode conventions specific to this project and have a single consumer. Most rules inspect Vue templates. Others cover colours, comments and code nesting.

## Key parts

- **Plugin entry**: `index.ts` collects the individual rule modules into one rule table (the `local/*` rules).
- **Vue template UI rules**: These are the guideline checks, many based on Vercel Web Interface Guidelines (WIG) items.
  - `field-autofill.ts`: text fields must say what they are, so autofill and mobile keyboards work. It only offers suggestions and never autofixes.
  - `img-dimensions.ts`: images must reserve their box to avoid layout shift.
  - `mobile-strategy.ts`: components that need a phone-friendly strategy must have one.
  - `navigation-is-a-link.ts`: `@click` handlers that only call `router.push` or `router.replace` should be links.
  - `no-hover-only.ts`: interactions that work only by hover or gesture are flagged.
  - `no-number-input.ts`: `type="number"` is forbidden.
  - `submit-button.ts`: buttons disabled because the form is invalid are refused.
  - `template-directive-description.ts`: `eslint-disable` comments in templates need a reason.
- **Shared template helpers**: `template-elements.ts` types the `vue-eslint-parser` template shapes and provides lookup helpers and an element-walking visitor hook. The template rules use it.
- **Colour and class rules**:
  - `theme-token.ts` requires every colour to be a named theme colour.
  - `stylesheet-classes.ts` discovers the app's own CSS classes from the stylesheets under `src/`. It separates global classes from classes valid in only one SFC, and it supports the `no-unknown-classes` rule.
- **Code-level rules**:
  - `max-depth-through-closures.ts` limits block nesting and keeps counting through callbacks, unlike the built-in `max-depth`.
  - `comment-links.ts` reports `.ts`/`.tsx` file references in comments that don't resolve to a real file. It works from the token stream and is not type-aware.
- **Config blocks for `eslint.config.ts`**:
  - `design-config.ts` builds the Tailwind lint blocks with `eslint-plugin-better-tailwindcss`. It reads the `@theme` in `src/styles/main.css` live.
  - `ui-guidelines-config.ts` holds the UI rules that are plain configuration: shared rule ids, the Vue style guide, and a ban on hand-rolled locale formatting. Its checks are registered in `scripts/audit/ui-guidelines/register.yaml`.

## How it connects

- **Repository root**: `eslint.config.ts` imports the plugin and the config builders (`design-config.ts`, `ui-guidelines-config.ts`). The rules read `src/` stylesheets and `src/styles/main.css`.
- **`scripts/`**: `design-config.ts` takes its severities and root font size from `scripts/design-policy.ts`. `theme-token.ts` takes its valid colour names from the same file. The UI-guideline checks are registered under `scripts/audit/ui-guidelines/`.
- **`scripts/docs/`**: `comment-links.ts` uses the same file-reference resolution machinery that is applied to `docs/*.md` pages.

## Where to start

- `index.ts`: shows the full rule table and what the plugin offers.
- `template-elements.ts`: read it before any Vue template rule. `no-number-input.ts` or `img-dimensions.ts` are good small examples of how a rule uses it.

## Connected modules
```mermaid
flowchart LR
    m_scripts_eslint["scripts/eslint/"]
    m_scripts["scripts/<br/>14 files"]
    m_scripts_docs["scripts/docs/<br/>4 files"]
    m_scripts_eslint --- m_scripts
    m_scripts_eslint --- m_scripts_docs
    style m_scripts_eslint stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts|scripts/]] · [[boilerplate-vue-frontend_scripts_docs|scripts/docs/]]

## Files
- `scripts/eslint/comment-links.ts` — Defines an ESLint rule, `commentLinks`, that scans every comment in a file for `.ts`/`.tsx` file references and reports any that don't resolve to a real file. It keeps comments from pointing at renamed or removed files, using the same resolution machinery that is applied to `docs/*.md` pages. It is deliberately not type-aware: comments are not in the AST, so it works from the token stream.
- `scripts/eslint/design-config.ts` — Builds the Tailwind half of the project's design lint as ESLint flat-config blocks for `eslint.config.ts`. It uses `eslint-plugin-better-tailwindcss` and reads the Tailwind `@theme` in `src/styles/main.css` live. A token added there is a valid class immediately, and the canonicaliser rewrites an equal arbitrary value into it. Severities and the root font size come from `scripts/design-policy.ts`.
- `scripts/eslint/field-autofill.ts` — Defines the custom ESLint rule `local/field-autofill`. It flags text fields in Vue templates that don't say what they are, so browsers and password managers can autofill them and mobile keyboards fit. It is based on Vercel Web Interface Guidelines items WIG:39, 40, 43 and 48. It only offers suggestions and never autofixes. Otherwise `eslint --fix` in lint-staged would rewrite frozen hits in every file someone touches.
- `scripts/eslint/img-dimensions.ts` — Defines the custom ESLint rule `local/img-dimensions`, which requires images to reserve their box before loading so the page does not jump (layout shift). It is derived from the Vercel Web Interface Guidelines (WIG:80). It checks Vue template elements: `<img>` and `<v-img>`.
- `scripts/eslint/index.ts` — Entry point for the project-local ESLint plugin that enforces this repo's design-system conventions. It aggregates the individual rule modules into a single rule table. The rules live in the repo rather than in a published plugin because they encode conventions specific to this repo and have only one consumer.
- `scripts/eslint/max-depth-through-closures.ts` — A custom ESLint rule (`maxDepthThroughClosures`) that limits block nesting while continuing to count through callbacks. ESLint's built-in `max-depth` resets to zero inside every function, so a `.then` callback or an arrow passed to `.map` hides the depth a reader still carries. This rule keeps counting through those closures.
- `scripts/eslint/mobile-strategy.ts` — Defines the custom ESLint rule `local/mobile-strategy`, which checks Vue templates for components that need a phone-friendly strategy. It reports at the element's line, so a new dialog or table that lacks its strategy fails lint where it is written.
- `scripts/eslint/navigation-is-a-link.ts` — Defines the custom ESLint rule `local/navigation-is-a-link` for Vue templates. It flags an `@click` handler whose only job is calling `router.push(…)` or `router.replace(…)`, because navigation should be a link (`:to`) that supports new tabs, Cmd/middle-click and shows its address. The rule is based on Vercel Web Interface Guidelines items WIG:19 and WIG:98.
- `scripts/eslint/no-hover-only.ts` — Defines the custom ESLint rule `local/no-hover-only`, which flags Vue template interactions that only work by hover or gesture. Phones have no hover and keyboards have no gesture, so each finding asks for a tap, click, or visible control that does the same thing. Hover cues in Tailwind classes (`hover:underline`) are left to the `no-restricted-classes` rule.
- `scripts/eslint/no-number-input.ts` — Defines the custom ESLint rule `local/no-number-input`, which forbids `type="number"` on form inputs in templates. Following GOV.UK guidance (and WIG:40), numbers should be entered in a text field with a numeric keypad (`type="text" inputmode="numeric"`), because `type="number"` scrolls its value on mouse wheel, accepts `e`, and is announced poorly by assistive tech.
- `scripts/eslint/stylesheet-classes.ts` — Discovers the app's own CSS classes by reading the stylesheets under `src/`, so the `no-unknown-classes` ESLint rule doesn't need a hand-maintained class list. It separates classes that are valid everywhere from classes that are valid only in one SFC, because a class's CSS only applies where it reaches.
- `scripts/eslint/submit-button.ts` — Defines the custom ESLint rule `local/submit-button`, which refuses a button that is greyed out because the form is invalid. The reasoning is that a disabled Save gives no explanation, whereas a pressable Save can show every error on the first press. The rule cites WIG:45/46, GOV.UK guidance on disabled buttons, and Shopify Polaris.
- `scripts/eslint/template-directive-description.ts` — Defines a custom ESLint rule, `template-directive-description`, that requires every `<!-- eslint-disable… -->` comment in a Vue template to carry a reason. It exists because `@eslint-community/eslint-comments/require-description` only reads script comments, so a template disable with no reason would otherwise pass all other rules.
- `scripts/eslint/template-elements.ts` — Shared helpers for the project's UI-guideline ESLint rules that inspect Vue templates. It declares the types for the parts of a `vue-eslint-parser` template that the rules read (elements, attributes, expression nodes) and provides lookup helpers plus the one visitor hook that walks every element. Each rule keeps its own checks; this file only names the parser's shapes.
- `scripts/eslint/theme-token.ts` — Defines the `local/theme-token` ESLint rule: every colour in source must be a named theme colour, or it is reported. It works on the AST, so findings land on the exact line in the editor and comments are never mistaken for strings. The valid colour names come from `scripts/design-policy.ts`, which derives them from the theme the app runs on.
- `scripts/eslint/ui-guidelines-config.ts` — Holds the UI-guideline ESLint rules that are plain configuration rather than custom `local/*` rule implementations. These cover shared rule ids, the Vue style guide, and a ban on hand-rolled locale formatting. It exists so `eslint.config.ts` can pull these blocks in as one unit. Shared rule ids (`no-restricted-syntax`, `no-restricted-properties`) are never frozen in the suppressions file. A hit needs a reasoned `eslint-disable-next-line`. The register of checks is `scripts/audit/ui-guidelines/register.yaml`.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
