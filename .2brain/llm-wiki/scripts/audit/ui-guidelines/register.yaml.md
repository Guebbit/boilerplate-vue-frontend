---
source: scripts/audit/ui-guidelines/register.yaml
source_sha256: e737bd81580c6cb0ae6b4a51a68813784d9a849b27abd9eb8e0c696ea653cf72
context_sha256: 2c1d4a1a1e6c8cc335832cf3dc7f31857c7dc650157ede76b9e3b39b52fb3a5b
generated_at: 2026-12-24T23:24:23.326875+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/ui-guidelines/register.yaml

## Purpose
A register with one row per UI-guideline check, covering existing checks, new ones and the rules the app does not apply. Each row maps a Web Interface Guidelines rule (`wig:NN`) to the mechanism that enforces it. `tests/cross-cutting/ui-guidelines-register.spec.ts` checks every row against the repo, so a renamed rule or a deleted spec fails there. The audit's Step 0 reads the file.

## Key elements
Everything sits under a top-level `rows:` list. Each row has these fields:
- `id`: unique row id, such as `wig-16`. A rule enforced in more than one way is split into suffixed rows (`wig-19a`, `wig-19b`).
- `source`: the originating guideline, written `wig:<number>`.
- `rule`: a short human-readable statement of the rule.
- `check`: one of `eslint | vitest | cypress | audit | excluded`.
- `where`: the location of the check, whose form depends on `check`:
  - `eslint`: a rule id configured for `src/**/*.vue`. Examples are `vuejs-accessibility/*`, `better-tailwindcss/no-restricted-classes`, `local/*` rules such as `local/field-autofill`, `local/navigation-is-a-link`, `local/no-number-input`, `local/submit-button` and `local/img-dimensions`, and core rules such as `vue/no-restricted-v-on` and `no-restricted-syntax`.
  - `vitest` and `cypress`: a file path. Examples are `tests/cross-cutting/css-guidelines.spec.ts`, `form-idiom.spec.ts`, `list-url-state.spec.ts`, `copy-style.spec.ts`, `tests/support/e2e/a11y-sweep.ts` and `tests/e2e/specs/layout-checks.cy.ts`.
  - `audit`: `<audit>:<item>`. The audits seen are `ui-guidelines` (items G2–G15, C5), `accessibility-manual`, `design-manual` and `lighthouse`.
  - `excluded`: the reason the rule is not applied. No excluded rows appear in the visible portion.
- `card`: the decision that shaped the row. This is `plan` or a card id of `.work/features/ui-guidelines`, such as `Q2`, `Q4`, `Q5a`, `Q5b`, `Q7a` or `Q7c`.

The visible rows cover accessibility (wig-16 to 27), focus (31 to 35), forms (39 to 49), motion (53 to 60), typography and content (64 to 76), images and performance (80 to 91), URL state, touch and gestures (97 to 110), and the start of the safe-area rule (114).

## Relationships
- `scripts/audit/ui-guidelines/SKILL.md`: the header says items of the `ui-guidelines` audit must be present in this file's SKILL.md. The audit reads the register in its Step 0.
- `tests/cross-cutting/ui-guidelines-register.spec.ts`: validates every row against the repo, including that referenced rules, files and audit items still exist.
- `tests/cross-cutting/copy-style.spec.ts`: the `where` target for the copy rules wig-64 (ellipsis character) and wig-67 (loading labels).
- `shared/rules/copy-terms.yaml`: no row visible here references it. The relationship is probably on the copy-rule side, but this portion doesn't show it.

## Notes
- A rule with several enforcement mechanisms gets a lettered row for each (`wig-32a` for classes and `wig-32b` for CSS). Several rows can share one `where`, for example `local/field-autofill` for wig-39, 40a, 43 and 48.
- Audit rows for sibling audits (`accessibility-manual`, `design-manual`, `lighthouse`) must name an item that exists in that audit. Items for `ui-guidelines` must exist in `SKILL.md`.
- The numbering skips ids, such as 28–30, 36–38 and 50–52. The visible part of the file doesn't say why. It could be that they are covered elsewhere or are excluded rows.
