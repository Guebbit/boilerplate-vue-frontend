---
source: src/modules/users/tests/e2e/users.visual.cy.ts
source_sha256: 7e0ce7046c3719336ab6e12382cd2a8e723b083c3c144112e391839128db8f75
context_sha256: 1dc013d72030c971afe80bf9cc359259eb0933741b0c49fe4960d8397bf25e10
generated_at: 2026-12-14T11:14:27.282764+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/e2e/users.visual.cy.ts

## Purpose
Cypress visual-regression spec for the users module. It declares which users-module routes get screenshot-compared and hands them to the shared `sweepVisual` helper, which does the actual work.

## Key elements
- `sweepVisual('users', [...], 'admin')`: the file's only statement.
  - `'users'` is the suite/module name.
  - The route list has one entry, `['users-list', '/en/users', '#users-list-page']`. The tuple holds a snapshot name, a URL path, and a CSS selector, in that order.
  - `'admin'` is the third argument. It most likely sets the role used for the sweep, but the file doesn't say so.

## Relationships
- Imports `sweepVisual` from `tests/support/e2e/visual-sweep.ts`, which is the only dependency. Any capture, comparison and login behavior lives there, not here.

## Notes
- This spec is not part of `npm run complete`.
- Run it with `npm run test:e2e:visual`.
- Re-record baselines with `npm run test:e2e:visual:update`, and only after looking at the diff image.
- To cover another users page, add a tuple to the route array.
