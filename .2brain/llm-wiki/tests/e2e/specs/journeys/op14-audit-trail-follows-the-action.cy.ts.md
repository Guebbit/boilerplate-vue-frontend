---
source: tests/e2e/specs/journeys/op14-audit-trail-follows-the-action.cy.ts
source_sha256: 8310ca3b94a02bd5092a95e3601d4c123df5d0c4687d66bf03bad3ef9719dead
context_sha256: f89226a99f37e8670a72c5a7fdb440d633ef928eadfbd469fefbd1421ad031df
generated_at: 2026-12-14T11:52:12.333420+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/op14-audit-trail-follows-the-action.cy.ts

## Purpose
A Cypress end-to-end journey (OP14) checking that the audit trail follows the action. An admin publishes a note and edits a user's phone. The "history" button on the user page then opens the audit page filtered to that user, and the same button on the note page filters it to that note. The audit row must name the changed field (`phone`) and must never show its value. The file declares `// requires-module: account, notes, observability, users`. An order's history is covered by a separate spec, `op14b`.

## Key elements
- `PHONE` is the constant `+390000000014`. The admin writes it, and the test asserts it never appears in the audit details.
- A single `describe` block, "OP14 · The audit trail follows the action", contains one `it`. Its `beforeEach` visits `/en`, restores state, then visits `/en` again.
- The test runs these steps in order:
  1. **Publish the note.** It publishes a note first, so the note's `note.status_changed` row exists before the user's history is read. A page that ignored the target would show that row and fail. `auditHas` confirms the row.
  2. **Find the user.** It resolves the `user` account's email and searches `/users/search` as admin to get the user ID.
  3. **Edit the phone.** It PATCHes `/users/{id}` with the phone as admin. `auditHas(userId, 'admin.user.updated')` returns rows, and the test asserts the edit row has `actorRole` `admin` and `outcome` `success`.
  4. **Open the user's history.** After logging in as admin, it opens `/en/users/{id}` and clicks `[data-test=user-history]`. It expects the path `/en/audit` with `target={userId}` in the query. It expects an `admin.user.updated` row and no row containing `note.`.
  5. **Check the details.** It expands `[data-test=audit-details-toggle]` on the update row. `[data-test=audit-details]` must contain `phone` and must not contain the phone value.
  6. **Open the note's history.** It visits `/en/notes/{noteId}` and clicks `[data-test=note-history]`. The query must contain `target={noteId}`. It expects a `note.status_changed` row and no `admin.user.` rows. `auditRowsFor(noteId)` must not include `admin.user.updated`.

## Relationships
- `tests/support/e2e/integrator.ts` provides `publishNote`, which publishes a note and yields its ID.
- `tests/support/e2e/steps.ts` provides `auditHas`, which asserts that an audit row with a given action exists for a target and yields the rows. It also provides `auditRowsFor`, which returns the audit rows for a target.

## Notes
- The test does not assert a row count on the user's audit page. Opening the page writes an `admin.user.viewed` row after the page's answer, so the count is unstable.
- The note is created before the user is edited on purpose. This ordering is what makes the "filtered to the target" assertions meaningful.
- Besides the two imports, the test calls custom Cypress commands (`cy.restore`, `cy.step`, `cy.accountOf`, `cy.apiAs`, `cy.loginAs`) that are not defined in this file.
