---
source: src/modules/locales/tests/e2e/locales.visual.cy.ts
source_sha256: 7f3e416af6a0351294ec0f8aeb0e05abda52c50542c83099ceeb5ace151888bb
context_sha256: 1dc013d72030c971afe80bf9cc359259eb0933741b0c49fe4960d8397bf25e10
generated_at: 2026-12-14T10:46:10.875222+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/e2e/locales.visual.cy.ts

## Purpose
Declares the locales module's visual-regression screens for the shared `sweepVisual` runner, which visits each screen and diffs a screenshot against its stored baseline. It is not part of `npm run complete`. Run it with `npm run test:e2e:visual`. Re-record baselines with `npm run test:e2e:visual:update`, and only after looking at the diff image.

## Key elements
- `sweepVisual('locales', [...], 'admin')`: the file's only call. It registers four screens under the `locales` module name. The final `'admin'` argument is passed through as-is. The file doesn't say what it controls.
- Tuple screens, in the form `[name, route, readySelector]`:
  - `locales-list` at `/en/locales`, ready on `[data-test=list-row]`.
  - `locales-dictionary` at `/en/locales/dictionary`, ready on `[data-test=dictionary-missing-count]`.
- Object screens, with `name`, `route`, `readySelector`, and optional `redact` and `prepare`:
  - `locale-entries` at `/en/locales/it`. It redacts the 4th column of the entries table (`#locale-entries-page tbody td:nth-child(4)`), the "Updated" timestamp.
  - `entity-translations` starts at `/en/locales` and redacts `[data-test=entity-subject]`. Its `prepare` hook:
    - creates a note with `cy.createNote()`;
    - seeds an `it` translation, `'Titolo di prova'`, with `cy.seedNoteTranslations`;
    - visits `/en/locales/translations/note/<id>`;
    - waits for `[data-test=translation-tabs]` to exist and `h1` to be visible;
    - calls `cy.settleNetwork()`.

## Relationships
- Imports `sweepVisual` from `tests/support/e2e/visual-sweep.ts`. That runner handles navigation, the ready wait, the `redact` and `prepare` options, the freeze and the screenshot diff. This file supplies only the data.

## Notes
- Ready selectors point at data rows rather than the page shell. The shell renders before the API answers, so a loading-state baseline would be stable but meaningless.
- The dictionary screen waits on `dictionary-missing-count` because the header counts arrive with the last language's baselines, well after the first row. A row-ready baseline would capture half-computed counts.
- `entity-translations` has no static route because it needs a real note id. Its `route` and `readySelector` only get the sweep past its own list-row wait. `prepare` then re-navigates and repeats the ready and settle wait before the freeze and snapshot.
- Redactions mask values that change every run. The "Updated" column shows this run's boot time, and the note's id in the subject line is new each run.
