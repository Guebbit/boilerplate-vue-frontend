---
source: src/modules/observability/tests/e2e/realtime.visual.cy.ts
source_sha256: 25d92887e08b8530013281fc9028abb7a519cfd76832cd7221e4e1ead000eaba
context_sha256: 1dc013d72030c971afe80bf9cc359259eb0933741b0c49fe4960d8397bf25e10
generated_at: 2026-12-14T11:06:23.243479+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/e2e/realtime.visual.cy.ts

## Purpose
Cypress visual-regression spec for the observability module's realtime playground screen. It does not contain test logic itself. It declares the screen to the shared `sweepVisual` runner, which visits the page and diffs a screenshot against its stored baseline.

## Key elements
- `sweepVisual('realtime', [...], 'admin')` is the only call in the file. Its arguments are:
  - `'realtime'`: the sweep name.
  - A list with one screen entry, `['realtime-playground', '/en/playground/realtime', '#realtime-playground-page']`. The entries appear to be a screen name, a route, and a ready selector. The module doc comment confirms only that a screen and its ready selector are declared.
  - `'admin'`: the third argument. The file does not say what it controls; it is presumably the user or role the sweep runs as.

## Relationships
- Imports `sweepVisual` from `tests/support/e2e/visual-sweep.ts`. That shared runner does the visiting and screenshot diffing against baselines.

## Notes
- This spec is not part of `npm run complete`. Run it with `npm run test:e2e:visual`.
- Re-record baselines with `npm run test:e2e:visual:update`, and only after looking at the diff image.
