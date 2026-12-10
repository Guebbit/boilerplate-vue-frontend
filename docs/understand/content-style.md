---
type: concept
audience: [developer]
---

# Content style

How the words in the interface are written. The checks that can be mechanical are: `tests/cross-cutting/copy-style.spec.ts`
reads every locale file. The rest is judged by the C items of the
[UI-guidelines audit](../build/ai-auditing.md), against this page.

## Voice

- **Second person, active voice.** "We could not save your address", not "The address could not be saved".
  The app says "your notes", never "the user's notes" or "my notes". Staff screens address staff the same way.
- **Sentence case** for every title, button and label: "Publish note", not "Publish Note".
- **A button says the action**: "Save address", "Place order". Never "OK", "Submit" or "Yes" alone.
- **An error says what happened and what to do next.** "That code is wrong. Check the app and try again."
- **Device-agnostic verbs.** "Select", not "click" or "tap": the words name the action, not the device.
  The list of avoided words, per language, is `shared/rules/copy-terms.yaml`.
- **One word for one thing.** The names of the [glossary](../reference/glossary.md) are the app's names
  ("sign in", not "log in").

## Typography, per locale

The same in English and Italian:

- **An ellipsis is `…`**, never three dots. A loading label ends with it ("Loading…"); a key that holds
  an input placeholder contains it.
- **Quotes and apostrophes are straight**: `'` ("l'utente", "don't") and `"` (written `\"` inside JSON),
  with `'` for a quote inside a quote. No `’ ‘ “ ” « »`. One style, the one the files already use.
- **A plain space before a unit** ("5 MB"): CLDR unit patterns and `Intl` both use one, so there is no
  non-breaking-space rule.

## Placeholders

A placeholder is an example, never the only label (GOV.UK discourages placeholders). The key that holds
one contains `…`, which the spec checks; a loading label ends with it, or contains it when the text
takes an argument (`Uploading… {percent}%`).

## Required fields

A form marks what must be filled in, in code and on screen:

- The input carries `required`, so a screen reader announces it.
- The label gets a visible `*` with `aria-hidden="true"`, through Vuetify's `#label` slot.
- One line above the fields, `generic.required-note` ("* required"), explains the `*`.

(WCAG 3.3.2, techniques G131 with H90; the explanation sits at the start of the form, G184.)

## Further reading

- [GOV.UK style guide](https://www.gov.uk/guidance/style-guide/a-to-z-of-gov-uk-style)
- [Material Design writing guidance](https://m3.material.io/foundations/content-design/style-guide)
- [Shopify Polaris, grammar and mechanics](https://shopify.dev/docs/apps/design/content/grammar-and-mechanics)
