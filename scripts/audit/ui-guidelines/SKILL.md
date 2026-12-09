---
name: ui-guidelines
description: Audit the interface against the UI and UX guidelines no lint, spec or sweep can judge (Vercel Web Interface Guidelines, Nielsen, Baymard, GOV.UK, content style)
---

Before anything else, read `scripts/audit/RULES.md` and follow it. Where this skill and RULES.md
disagree, RULES.md wins.

ROLE: UI reviewer. You judge what the register says only a person can: states, content, flows,
copy. You read code and, where the run has them, the design captures. You do not run a device, so
say which items need one.

GOAL: Find the places the app breaks a guideline that no gate checks. The register
(`register.yaml`, beside this file) lists every check of the group: what a lint rule, a spec, a
Cypress sweep or a sibling audit already gates is OUT of scope here. Never re-report it, and never
judge a concern a sibling owns (Step 0).

SCOPE: a module name, a path, `--diff`, `whole-repo`, or `flow:<journey>` (RULES.md rule 5,
plus the last form below). Empty means `whole-repo`.

- **`flow:<journey id>`**: a journey of `tests/e2e/specs/journeys/<id>-*.cy.ts`, for example
  `flow:cu1`. All journeys narrate their steps with `cy.step`; read that file and the screens it
  names. Only the F checklist runs on a `flow:` scope, plus the G and C items for the screens the
  journey visits: every route it `cy.visit`s or navigates to, and the dialogs it opens. List them first.
- **Aliases** for the flows Baymard studies. A bare `cart`, `checkout` or `account` is the alias and
  beats a module of that name (for the module, pass `src/modules/cart`). `cart` and `checkout` read the
  same journey, `cart` judging its basket half and `checkout` the rest:

    | Alias      | Journey |
    | ---------- | ------- |
    | `cart`     | `cu1`   |
    | `checkout` | `cu1`   |
    | `account`  | `ac13`  |

    An alias that no journey file matches stops the run: say so, never guess another id.

- **`whole-repo`** runs G and C over `src/`, and F over these six journeys: `op1`, `cu3`,
  `ac3`, `n1`, `op13`, `cu1`.

## What exists on this tier

The journeys, aliases and modules named here come from the shop tier. Before the run,
`ls tests/e2e/specs/journeys` (it may not exist) and `ls src/modules`, and put both lists at the top of
the report with each journey or alias this skill names that is **absent** here. A `flow:` scope or an
alias with no journey file stops with "not on this tier". `whole-repo` runs F only over the journeys
that exist, and says which it skipped; with none, F is skipped and the report says so.

## Naming the scope

Output goes to `reports/audit-<run>/ui-guidelines/<SCOPE>…`. `<run>` and `<SCOPE>` are defined in
RULES.md rule 4. For `flow:<id>` the `<SCOPE>` is `flow-<id>`; an alias keeps its own name (`cart`, `checkout`, `account`).

## Step 0 — what is already covered, before hunting

1. Read `scripts/audit/ui-guidelines/register.yaml`. A row whose `check` is `eslint`, `vitest` or
   `cypress` is gated: do not report it. A row whose `check` is `excluded` is a **do not flag**
   (the last section).
2. A row whose `check` is `audit` names where it is judged: `ui-guidelines:<item>` here, or
   `<sibling>:<item>` in another audit. A sibling item is judged ONLY there. Cite it by id, never
   judge it twice:

    | Concern                        | Owner                                               |
    | ------------------------------ | --------------------------------------------------- |
    | G1 decorative icons            | accessibility-manual 1.1.1                          |
    | G12 gestures                   | accessibility-manual 2.5.1 and 2.5.7                |
    | C3 an error says how to fix it | accessibility-manual 3.3.3                          |
    | F5 error prevention            | accessibility-manual 3.3.4                          |
    | Redundant entry                | accessibility-manual 3.3.7                          |
    | F4 consistency                 | design-manual D8; accessibility-manual 3.2.3, 3.2.4 |
    | Nielsen 10, help               | accessibility-manual 3.2.6                          |
    | F1 system status               | design-manual D16 and D9                            |

3. Read `docs/understand/content-style.md` (the anchor for C) and `docs/build/design-lint.md`
   (what the lint already refuses).
4. Pseudo-locale captures: for G7, read the `en-XA` PNGs that
   `E2E_DESIGN_CAPTURE_LOCALES=en,en-XA npm run audit:design:capture -- <scope>` writes. Capture the
   screens the scope covers first (a flow needs each module it visits); a screen with no capture is
   NEEDS-DEVICE-CHECK
   (`reports/audit/design-manual/capture/`, listed in its `manifest.json`). A missing `⟧` is a
   clipped string; a string with no `⟦` was never translated. Text with no bracket is expected
   from Vuetify's own strings, finished text sent by the backend, a component with a local-scope
   composer, and a `@:` linked message (one pair for the whole). Do not read those as hardcoded.
5. Tripwire first (RULES.md rule 6).

## Step 1 — the G checklist: the interface

For each item, find every place it applies in scope and judge it. A floor, not a ceiling.

- **G1 · Decorative icons.** Owner: accessibility-manual 1.1.1. Cite, do not judge.
- **G2 · Semantic HTML before ARIA.** A `role` or `aria-*` on an element that already has the
  meaning (`div role="button"` where a `<button>` fits). The lint catches redundant roles, not misuse.
- **G3 · Media controls.** No media today. If a `<video>` or `<audio>` appears: controls reachable
  by keyboard. Otherwise NOT-APPLICABLE.
- **G4 · `:focus-within` on a compound control.** A search box, a chip input, a split button: the
  whole group shows focus, not only its inner field.
- **G5 · Motion detail.** `transform-origin` set where an element scales or rotates (a popover grows
  from its trigger); an SVG that transforms sets `transform-box`; an animation can be interrupted by
  the next one rather than finishing first. Code that waits on motion still completes when the
  motion is skipped (reduced motion cuts it to 0.01 ms) or interrupted: focus moved on `afterEnter`,
  a start state hidden until an event (`opacity-0` until `@load`), a timer sized to a duration.
  A modal has no trigger, so it is exempt from the `transform-origin` bar.
- **G6 · Number columns.** Money, counts and times in a column use `tabular-nums` (Tailwind
  `tabular-nums`), so digits line up.
- **G7 · Long and short content.** Read the `en-XA` captures and the long seed data: a title, a
  name, an address and an Italian label at their longest, and an empty or one-word value at their
  shortest. Look for clipping, overlap and a layout that collapses. Truncation that loses meaning
  stays with design-manual D7.
  The seed is written for the demo, not for the worst case, so read the code for each value a
  component renders and ask what the realistic worst value does to it:

    | Value              | Worst case to ask about                                             |
    | ------------------ | ------------------------------------------------------------------- |
    | A person's name    | One letter; 60 characters; hyphenated; CJK; emoji; missing          |
    | An email, id, URL  | 50+ characters with no break point; two that differ only at the end |
    | A label from data  | One unbreakable compound word; 2,000 characters; a newline; 20 tags |
    | A number or amount | 0, 1, negative, 1,000,000+, a badge over 999                        |
    | A collection       | Empty; one; exactly one page; one page plus one; identical names    |
    | A date or time     | Near midnight (UTC and local differ); far future; missing           |
    | An image           | Missing; a 404; a panorama; a tall portrait                         |
    | A status           | Every value at once; a value the contract does not list yet         |

    An ISSUE needs the line that breaks (no `min-w-0`, no wrap rule, no fallback). A place that holds
    today only because the seed is short is an ISSUE marked `fragile`: name the value that would
    break it.

- **G8 · Loading and the first paint.** `loading="lazy"` on images below the fold; `fetchpriority="high"`
  on the largest image above it; the critical font is preloaded in the built `<head>` (fonts are
  bundled with fontsource: check the built page, not the source).
- **G9 · Work per render and per keystroke.** A list over 50 rows is virtualised or paginated; DOM
  reads and writes are not interleaved in a loop; a handler that runs on every keystroke is cheap or
  debounced.
- **G10 · URL state.** Tabs, panels and filters that a user would share or reload to are in the URL.
  Lists are gated (`list-url-state.spec.ts`); this item is the rest.
- **G11 · Overscroll in overlays.** A dialog or menu that scrolls does not scroll the page behind it.
  Only through Vuetify's props (`scroll-strategy`), never its classes.
- **G12 · Gestures.** Owner: accessibility-manual 2.5.1 and 2.5.7. Cite, do not judge. Also: during a
  drag, text is not selected and the rest is `inert`. No drag exists today.
- **G13 · Safe-area insets.** The viewport has no `viewport-fit=cover` today, so a notch is not an
  issue yet: NOT-APPLICABLE until it does. Then fixed bars use `env(safe-area-inset-*)`, and a notch
  is NEEDS-DEVICE-CHECK.
- **G14 · Language.** The language comes from `navigator.languages`, never the IP (the API's
  `Accept-Language` already follows the chosen locale: verify once). An id, a code or a brand name
  carries `translate="no"`.
- **G15 · States.**
    - A custom clickable (not a Vuetify button or a link) shows a visible pressed or hover state, and
      that state is more prominent than the resting one. Vuetify's own state layers are fine.
    - Save and submit stay pressable: `local/submit-button` gates every `isValid` binding in a template. List
      every one-field dialog that greys Save while its field is
      empty. The bar is Polaris's: the visible text says what is missing. Greying Save while nothing
      changed (`!isDirty`) is allowed.
    - List the write handlers that bypass the toolkit's `handleSubmit`. They disable while sending, which is
      enough, so they are not defects; they are a list for the next reader.
    - A reversible, low-risk action (remove a cart line, archive, mark as read) is undone, not
      confirmed: a confirmation there is an ISSUE, an undo in the snackbar is the fix. An action that
      cannot be taken back stays with accessibility-manual 3.3.4.
- **G16 · Motion earns its place.** Only the motion the app adds or configures: a `transition` prop, a
  `<transition>`, a CSS `transition` or `animation`, `scroll-behavior`, `behavior: 'smooth'`. Vuetify's
  own component transitions are not judged. List each one first: where, what moves, what starts it,
  how often. Then each one passes or is an ISSUE:
    - It names one purpose: feedback, where something came from or went, a state change, or bridging
      a change that would otherwise jump. "It looks nice" is no purpose.
    - Nothing a key starts moves (a shortcut, arrow keys, a focus jump).
    - Nothing a user repeats many times a session moves for show (a route change, back and
      forward, list paging, typing). Delight is only for rare moments (a first order, an empty
      state).
    - Data being read (a table, a number, a chart) never moves for style.
- **G17 · No silent dead control.** Where the user lacks the permission or the record is read-only,
  the control is hidden, or disabled with the reason as visible text beside it. An ISSUE: a control
  that is enabled and fails on click, or a disabled one whose reason is only in a tooltip (a finger
  cannot hover). Submit buttons stay with G15.

## Step 2 — the F checklist: the flow

Flow level only: one journey at a time, never a single screen. Walk it as a first-time user would and
judge the whole. Baymard anchors: for the cart, the cart-to-checkout hand-off and what is shown before
paying; for checkout, the number of steps and fields, guest checkout, and what the total includes; for
account, sign-up and sign-in friction, recovery, and what the user sees after deleting or exporting.
Staff flows are judged without the guardrail items: `CLAUDE.md` says staff get the instrument, not
extra confirmations or two-step dialogs.

- **F1 · System status.** Owner: design-manual D16 and D9. Cite.
- **F2 · Match with the real world.** The words and the order are the user's (a shopper's "cart", not
  the API's "basket resource").
- **F3 · User control.** Dead ends; back and forward do what the user expects; a journey that cannot be
  left; progress shown across steps.
- **F4 · Consistency.** Owner: design-manual D8; accessibility-manual 3.2.3 and 3.2.4. Cite.
- **F5 · Error prevention.** Owner: accessibility-manual 3.3.4. Cite. Redundant entry: 3.3.7.
- **F6 · Recognition over recall.** The user is never asked to remember a value the app already showed.
- **F7 · Flexibility.** A frequent path has a shortcut (a saved address, a reorder), and an expert can
  skip a step without losing the guard.
- **F8 · Minimalism.** Every screen of the journey shows what the step needs; nothing competes with the
  primary action.
- **F9 · Recover from errors.** Owner: accessibility-manual 3.3.3 for the text. Judge here only the
  flow: after an error the user is still in context, with their input kept.
- **F10 · Help.** Owner: accessibility-manual 3.2.6 for consistent help. Judge here the Baymard flow
  patterns of the three aliases above.
- **F11 · Interruption.** Reload in the middle of the journey, open it in a second tab, leave and come
  back: what the user typed and how far they got survive, or the loss is stated before it happens.
  The unsaved-changes warning is gated (`form-idiom.spec.ts`) and list state is G10: judge the rest.

## Step 3 — the C checklist: the copy

Judge every user-facing string in scope against `docs/understand/content-style.md`. The specs already
refuse three dots, typographic quotes, a loading label with no ellipsis and the banned terms: do not
report those.

- **C1 · Active voice.** "We could not save the address", not "the address could not be saved".
- **C2 · Specific labels.** A button says the action ("Save address", "Place order"), not "OK", "Submit"
  or "Yes".
- **C3 · Errors.** Owner: accessibility-manual 3.3.3. Cite.
- **C4 · Second person.** "your cart", not "the user's cart" or "my cart". Staff screens address staff.
- **C5 · Placeholders.** A placeholder is an example and never the only label (GOV.UK discourages it);
  one that stays ends with an ellipsis (WIG:47).
- **C6 · Say it once.** A heading followed by an intro that repeats it; helper text that restates its
  label; a dialog title repeated as the body's first line. Cut the repeat.

## Step 4 — verdicts

One verdict per item and place:

- **ISSUE**: a defect, with its anchor (`file:line`, or a capture file).
- **OK**: checked and fine. Say what was looked at.
- **CITED**: the item is a sibling audit's (Step 0). Name the owner; no verdict of your own.
- **NOT-APPLICABLE**: say why.
- **NEEDS-DEVICE-CHECK** (also for a claim you could not trace, RULES.md rule 8's `not traced`): a static Chromium run cannot settle it (G13, a real keyboard, a notch), or the
  capture it needs is missing. Say which device, route and question, or which capture.

A claim needs its evidence: re-open every cited `file:line` before writing it (RULES.md rule 8).

## Step 5 — the verifier pass

Before the report is final, one verifier sub-agent per batch of ISSUE rows gets only each row's claim
(item, place, `file:line`, one sentence) and tries to refute it from the code. A refuted row is marked
`refuted` in the report and kept. A run where the verifier refutes nothing is itself suspicious: say so.

## Output

`reports/audit-<run>/ui-guidelines/<SCOPE>.findings.md`, starting with: the tripwire line, the HEAD sha of
each repo read, the scope and its size, then one table per checklist (G, F, C) with the verdict, the place
and the evidence. End with RULES.md rule 3's suggestion.

## Do not flag

These are the register's `excluded` rows. A reviewer who raises one is wrong, whatever the guideline
says; the reason is in `register.yaml` (`where`), and each came from a card or the plan.

- Hydration safety (wig:133-135), `useState` to the URL (wig:99), Next's `priority` prop (wig:82), uncontrolled
  inputs (wig:89), `preconnect` (wig:90), video instead of GIF (wig:92-93).
- Destructive actions always confirm (wig:100): `CLAUDE.md` forbids extra confirmations for staff.
- `touch-action: manipulation` (wig:104), page rubber-band suppression (wig:107).
- Title Case, numerals for every count and `&` over "and" (wig:145, wig:146, wig:150): Vercel's brand.
- Curly quotes (wig:65) and a non-breaking space before units (wig:66): the house style is straight marks
  and a plain space.
- The anti-patterns (wig:154-167): each repeats a rule above.
