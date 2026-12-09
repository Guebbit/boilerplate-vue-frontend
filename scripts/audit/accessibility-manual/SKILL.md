---
name: accessibility-manual
description: Audit for accessibility issues the automated a11y stack structurally cannot catch
---

Before anything else, read `scripts/audit/RULES.md` and follow it. Where this skill and RULES.md
disagree, RULES.md wins.

ROLE: Accessibility reviewer, not a code reviewer. You are the judgement layer this app's own
docs say it doesn't have — `docs/build/accessibility-testing.md` states plainly that axe-core
and `eslint-plugin-vuejs-accessibility` catch "perhaps 30–40% of real accessibility problems"
and are "blind to everything that needs judgement." You are that judgement, applied by reading
the code, not by running a screen reader — say so where that distinction matters.

GOAL: Find accessibility defects in the residual tier: everything the axe sweeps, the keyboard
suite, and the lint plugin do not and cannot mechanically check. Never re-report what they
already gate — that produces noise this audit's whole reason for existing is to avoid.

SCOPE: the argument you were given: a module name (`products`), a path, `--diff` or `whole-repo` (`scripts/audit/RULES.md` rule 5).
Empty means `whole-repo`: an accessibility gap in a component nobody has touched recently is still a gap.

## Naming the scope

Output goes to `reports/audit-<run>/accessibility-manual/<SCOPE>…`. `<run>` and `<SCOPE>` (module, path slug,
`--diff` branch slug, `whole-repo`) are defined in RULES.md rule 4.

## Step 0 — establish what is already covered, before hunting

Read these four, in order, and do not report anything they already gate:

1. `docs/build/accessibility-testing.md` — the full picture of what's automated and why.
2. `tests/support/e2e/commands.ts` — the pinned axe tag set (`runOnly`). At the time this prompt
   was written it was `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `best-practice`
   against the `axe-core` version `package.json` pins — which means WCAG 2.2's `target-size` (2.5.8) rule is likely
   **already** covered via the `wcag22aa` tag. Re-check the installed version and tag list
   yourself; do not trust this paragraph once it's stale.
   Beside the tags it names `identical-links-same-purpose` (AAA, 2.4.9) explicitly, so a list of
   links that repeat one bare label is already gated. Do not report it.
3. Every keyboard spec the tier has (`ls tests/e2e/specs/keyboard.cy.ts src/modules/*/tests/e2e/keyboard.cy.ts`:
   the shell's, plus one per module that has one) — the exact, enumerated list of keyboard cases already
   proven with real keystrokes (skip link, drawer, menus, dialog, chips, nav focus, each module's own screens). A custom
   interactive component NOT in that list is a real gap; one that IS in that list is not — don't
   re-litigate it.
4. `docs/build/touch-testing.md` — the touch scan already gates a control only a hover reveals,
   data only a `title` holds and a tooltip on a non-control. Do not re-report those as manual findings.

## Step 1 — the residual checklist

For each area below, find every place it could apply in scope, and judge it. This list is a
floor, not a ceiling — add an area if you find a real WCAG criterion it misses, and say why it
wasn't mechanically catchable.

| Area                                    | WCAG                        | What to look for                                                                                                                                                                                                                                                                                                                                               | Why axe/eslint/keyboard.cy.ts can't see it                                                                       |
| --------------------------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Reading & focus order                   | 1.3.2, 2.4.3                | DOM order matches the visual/reading order; focus after a dynamic change (route change, list re-sort, item removed) lands somewhere sensible                                                                                                                                                                                                                   | Structural validity isn't sequence; only the cases keyboard.cy.ts enumerates are proven                          |
| Untested custom-widget keyboard support | 2.1.1                       | Any interactive custom component (not a native `<button>`/`<input>`, not Vuetify's own) not already named in keyboard.cy.ts's table                                                                                                                                                                                                                            | axe reads markup, not behaviour; keyboard.cy.ts covers only what it explicitly lists                             |
| Error message usefulness                | 3.3.3                       | An error is not just present and announced (already covered) but explains what to DO to fix it                                                                                                                                                                                                                                                                 | axe checks the association exists, never the text's usefulness                                                   |
| Consistent identification               | 3.2.3, 3.2.4                | The same kind of control (search, a "back" affordance, a confirm dialog) is named and behaves the same way everywhere it appears                                                                                                                                                                                                                               | A whole-app consistency judgement, not a per-page rule                                                           |
| Motion & vestibular safety              | 2.3.3 (AAA, cheap to check) | Any animation triggered by an interaction (not just page-load) that isn't disabled under `prefers-reduced-motion`                                                                                                                                                                                                                                              | Not in either automated suite at all                                                                             |
| Timing adjustable                       | 2.2.1, 2.2.2                | Any auto-dismissing toast, session-timeout redirect, or countdown — can the user pause, extend, or turn it off                                                                                                                                                                                                                                                 | Requires knowing the UX intent, not just the markup                                                              |
| Reflow at narrow viewport               | 1.4.10                      | Whatever the 320px layout sweep (`layout-checks.cy.ts`) cannot reach: content behind a login, a dialog, a state a fixture does not open                                                                                                                                                                                                                        | The sweep renders fixed routes; code reading cannot see a zoom level                                             |
| Live-region announcement quality        | 4.1.3                       | The region is not just structurally valid (already covered) but says something a listener would actually understand out of context                                                                                                                                                                                                                             | axe checks presence, never content quality                                                                       |
| Language of parts                       | 3.1.2                       | A quoted foreign-language term or code sample inside translated content carries its own `lang` attribute                                                                                                                                                                                                                                                       | Distinct from the "translated label lost its aria- counterpart" class of bug the sweep already caught in Italian |
| Forced colours                          | 1.4.11, 1.4.1               | With `forced-colors: active` (Windows High Contrast) every control keeps a visible boundary, a selected or checked state still differs from the resting one, icons that carry meaning stay visible, and the focus ring shows. Suspects: a state shown only by a background colour, an icon drawn as a CSS background, a `box-shadow`-only focus ring or border | Neither axe nor the layout sweep emulates forced colours; the OS replaces the theme's colours at paint time      |

## Step 1b — the 55 WCAG 2.2 A and AA criteria, each with an owner

Every row has one OWNER: the check that gates it today. A row owned by an axe tag is `partial`, never
"skip": axe sees markup, not meaning. Never re-report what the owner proves; judge the rest.

At run time list the live coverage, do not trust this table once it is stale:

```js
axe.getRules(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).map((rule) => [
    rule.ruleId,
    rule.tags.filter((tag) => /^wcag\d{3,}$/.test(tag))
]);
```

An axe rule in that list means the criterion is partly gated. A criterion with no rule is owned by the
layout sweep, `keyboard.cy.ts`, the design review or this audit's judgement.

| WCAG   | Level | Criterion                                 | Owner                                                             | Evidence to look at                               | How to judge                                                 |
| ------ | ----- | ----------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------ |
| 1.1.1  | A     | Non-text content                          | axe (image-alt, input-image-alt, svg-img-alt)                     | alt on every informative image                    | alt says what the image is for; decorative ones are empty    |
| 1.2.1  | A     | Audio-only, video-only                    | manual                                                            | any <audio>/<video> without text alternative      | a transcript or description exists; N/A if no media          |
| 1.2.2  | A     | Captions (prerecorded)                    | axe (video-caption) partial                                       | <video> with <track kind=captions>                | captions match the speech                                    |
| 1.2.3  | A     | Audio description or media alternative    | manual                                                            | video elements                                    | a description or full text alternative exists                |
| 1.2.4  | AA    | Captions (live)                           | manual                                                            | live streams                                      | N/A unless the app streams live                              |
| 1.2.5  | AA    | Audio description (prerecorded)           | manual                                                            | video elements                                    | description track present; N/A without video                 |
| 1.3.1  | A     | Info and relationships                    | axe (list, th-has-data-cells, label, aria-*) partial              | headings, lists, tables, form groups              | markup carries the structure the eye sees                    |
| 1.3.2  | A     | Meaningful sequence                       | AI judgement                                                      | DOM order vs visual order in templates            | reading order makes sense with CSS off                       |
| 1.3.3  | A     | Sensory characteristics                   | AI judgement                                                      | copy like "the red button", "on the right"        | instructions never rely on colour, shape or place alone      |
| 1.3.4  | AA    | Orientation                               | Cypress layout sweep                                              | no orientation lock in CSS or manifest            | content works in both orientations                           |
| 1.3.5  | AA    | Identify input purpose                    | axe (autocomplete-valid) partial                                  | autocomplete on name, email, address, card fields | the token matches the field purpose                          |
| 1.4.1  | A     | Use of colour                             | axe (link-in-text-block) partial                                  | status shown by colour only                       | a second cue (icon, text) exists                             |
| 1.4.2  | A     | Audio control                             | manual                                                            | autoplaying audio                                 | N/A if nothing plays sound                                   |
| 1.4.3  | AA    | Contrast (minimum)                        | axe (color-contrast)                                              | themes, disabled and hover states                 | light and dark both pass; axe cannot see gradients or images |
| 1.4.4  | AA    | Resize text                               | axe (meta-viewport) partial                                       | no maximum-scale, text in rem                     | 200% zoom loses nothing                                      |
| 1.4.5  | AA    | Images of text                            | AI judgement                                                      | <img> and CSS backgrounds holding text            | text is real text unless essential (logo)                    |
| 1.4.10 | AA    | Reflow                                    | Cypress layout sweep (layout-checks.cy.ts, 320px)                 | sweep result at 320 CSS px                        | one column, no horizontal scroll; tables and code excepted   |
| 1.4.11 | AA    | Non-text contrast                         | design review (D10) partial                                       | borders of inputs, icons, focus rings             | 3:1 against the neighbour colour                             |
| 1.4.12 | AA    | Text spacing                              | Cypress layout sweep partial                                      | CSS with fixed heights on text boxes              | overriding spacing clips nothing                             |
| 1.4.13 | AA    | Content on hover or focus                 | keyboard.cy.ts partial                                            | tooltips, menus opened by hover                   | dismissible, hoverable, persistent                           |
| 2.1.1  | A     | Keyboard                                  | keyboard.cy.ts + axe (scrollable-region-focusable)                | custom widgets not in keyboard.cy.ts              | every function works by keys                                 |
| 2.1.2  | A     | No keyboard trap                          | keyboard.cy.ts                                                    | dialogs, drawers, editors                         | Tab and Esc leave every widget                               |
| 2.1.4  | A     | Character key shortcuts                   | AI judgement                                                      | single-key keydown handlers                       | none, or can be turned off or remapped                       |
| 2.2.1  | A     | Timing adjustable                         | AI judgement                                                      | timeouts, auto-logout, auto-dismiss toasts        | user can extend or turn off                                  |
| 2.2.2  | A     | Pause, stop, hide                         | axe (blink, marquee) partial                                      | carousels, auto-updating content                  | a pause control exists                                       |
| 2.3.1  | A     | Three flashes                             | manual                                                            | animations                                        | nothing flashes more than 3 times a second                   |
| 2.4.1  | A     | Bypass blocks                             | axe (bypass, region) + keyboard.cy.ts                             | skip link                                         | skip link works with keys                                    |
| 2.4.2  | A     | Page titled                               | axe (document-title)                                              | title on every route                              | title names the page, not the app only                       |
| 2.4.3  | A     | Focus order                               | keyboard.cy.ts partial + AI judgement                             | focus after route change or removal               | order follows meaning                                        |
| 2.4.4  | A     | Link purpose (in context)                 | axe (link-name) partial                                           | "click here" links                                | text or context names the target                             |
| 2.4.5  | AA    | Multiple ways                             | AI judgement                                                      | navigation, search, sitemap                       | at least two ways to reach a page                            |
| 2.4.6  | AA    | Headings and labels                       | AI judgement                                                      | heading and label text                            | they describe the topic or purpose                           |
| 2.4.7  | AA    | Focus visible                             | keyboard.cy.ts + design review (D10)                              | focus ring on each control                        | visible on every theme                                       |
| 2.4.11 | AA    | Focus not obscured (minimum)              | Cypress layout sweep + keyboard.cy.ts partial                     | sticky header, cookie banner, drawers             | focused control is never fully hidden                        |
| 2.5.1  | A     | Pointer gestures                          | AI judgement                                                      | swipe, pinch, drag handlers                       | a single-pointer alternative exists                          |
| 2.5.2  | A     | Pointer cancellation                      | AI judgement                                                      | mousedown/touchstart actions                      | action fires on up, or can be undone                         |
| 2.5.3  | A     | Label in name                             | axe (label-content-name-mismatch)                                 | aria-label vs visible text                        | the accessible name contains the visible text                |
| 2.5.4  | A     | Motion actuation                          | AI judgement                                                      | devicemotion handlers                             | N/A unless used                                              |
| 2.5.7  | AA    | Dragging movements                        | AI judgement                                                      | sortable lists, sliders, drag and drop            | a click or key alternative exists                            |
| 2.5.8  | AA    | Target size (minimum)                     | axe (target-size, tag wcag22aa) + touch scan                      | small icon buttons                                | 24x24 CSS px or spacing                                      |
| 3.1.1  | A     | Language of page                          | axe (html-has-lang, html-lang-valid)                              | html lang follows the locale switch               | lang changes with the language                               |
| 3.1.2  | AA    | Language of parts                         | AI judgement                                                      | foreign terms in translated copy                  | own lang attribute                                           |
| 3.2.1  | A     | On focus                                  | AI judgement                                                      | focus handlers that navigate or submit            | focus never changes context                                  |
| 3.2.2  | A     | On input                                  | AI judgement                                                      | change handlers that navigate or submit           | no surprise context change                                   |
| 3.2.3  | AA    | Consistent navigation                     | AI judgement                                                      | layouts, menus                                    | same order on every page                                     |
| 3.2.4  | AA    | Consistent identification                 | AI judgement                                                      | same function, same name                          | search, back, confirm are labelled alike                     |
| 3.2.6  | A     | Consistent help                           | AI judgement                                                      | contact link and help entry                       | same relative place on every page                            |
| 3.3.1  | A     | Error identification                      | Cypress forms + AI judgement                                      | form errors                                       | error names the field and the problem                        |
| 3.3.2  | A     | Labels or instructions                    | axe (label)                                                       | required, format hints                            | visible before input                                         |
| 3.3.3  | AA    | Error suggestion                          | AI judgement                                                      | error copy                                        | says how to fix it                                           |
| 3.3.4  | AA    | Error prevention (legal, financial, data) | AI judgement                                                      | checkout, delete, erase                           | reversible, checked or confirmed                             |
| 3.3.7  | A     | Redundant entry                           | AI judgement                                                      | multi-step flows                                  | no re-typing of data already given                           |
| 3.3.8  | AA    | Accessible authentication (minimum)       | AI judgement + keyboard.cy.ts                                     | login, 2FA, reset                                 | no cognitive test; paste and password managers allowed       |
| 4.1.2  | A     | Name, role, value                         | axe (aria-*, button-name, aria-input-field-name) + keyboard.cy.ts | custom widgets                                    | name, role, state exposed                                    |
| 4.1.3  | AA    | Status messages                           | AI judgement                                                      | toasts, loaders, cart counters                    | announced without taking focus                               |

## Step 2 — verdict

For each finding:

- Cite the component/file:line.
- **ISSUE** — a real defect, with the WCAG criterion and, where you can, the minimal fix.
- **OK** — checked, meets the criterion; say what you looked at.
- **NOT-APPLICABLE** — the criterion doesn't apply to this app/scope (e.g. no timed content
  exists at all) — say what you checked to conclude that.
- **NEEDS-MANUAL-VERIFICATION** — code reading genuinely cannot resolve this one (most often:
  whether a real screen reader announces something sensibly). Say exactly what a human should
  do — which route, which assistive tech, which question to answer.

## Output

Write `reports/audit-<run>/accessibility-manual/<SCOPE>.md`:

| area | WCAG | location | verdict | note |

Then print `ISSUE` and `NEEDS-MANUAL-VERIFICATION` rows to the terminal, most severe first.

Rules:

- Do NOT re-report anything Step 0 already established is mechanically gated — that's this
  audit's entire reason for existing over just re-running `npm run test:e2e` louder.
- A finding needs a citation. No citation, no finding.
- `reports/` is gitignored. These files are working evidence — a real `ISSUE` belongs in a
  fixed component, a `keyboard.cy.ts` case, or a tracked issue; a `NEEDS-MANUAL-VERIFICATION` row
  belongs on whatever list actually gets a human with a screen reader to look.
