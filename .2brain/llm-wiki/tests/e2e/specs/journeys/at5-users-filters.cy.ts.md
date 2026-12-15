---
source: tests/e2e/specs/journeys/at5-users-filters.cy.ts
source_sha256: 0949eaed5091d32d00290931ccb03362669af2a6aff1469df5098a8277e9b0bd
context_sha256: fa94525369c4369e29e33a068cea6a8ca56221a1a6f59f3ffeca31726dc84bed
generated_at: 2026-12-14T11:48:51.359829+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/at5-users-filters.cy.ts

## Purpose
Cypress end-to-end journey "AT5 · Users list filters". It checks that, on the admin Users list, the email, id, active, text and deleted filters each narrow the list to the matching rows, and that "reset" restores the full list. The seeded customer (looked up through `cy.accountOf('user')`) is the witness. The file header says the banned `marcus` account is another witness, one that appears only under "Inactive". The spec itself never references `marcus`.

## Key elements
- `// requires-module: account, users` — header comment declaring the modules this spec needs.
- `UserLike` — local interface covering only the `id` field the story reads from API results.
- `describe('AT5 · Users list filters')` — the suite. Its `beforeEach` does the following:
  - visits `/en`;
  - calls `cy.restore()`;
  - logs in with `cy.loginAs('admin')`;
  - starts `cy.trackNetwork()`;
  - opens `/en/users`;
  - waits with `cy.settleNetwork()`.
- The single `it` runs these steps in order:
  1. Gets the customer's email, then resolves their id by calling `cy.apiAs('admin', 'POST', '/users/search', { email })`.
  2. Captures the unfiltered listing with `listedIds()`.
  3. **email**: the list equals `[customerId]`. After reset it equals the original listing.
  4. **id**: the list equals `[customerId]`, then reset.
  5. **inactive**: with "Inactive" selected, the list excludes the customer and has at least one row. Combined with the id filter, "Active" gives `[customerId]` and "Inactive" gives `[]`.
  6. **text**: using the email's local part, the result includes the customer and is shorter than the full list.
  7. **deleted**: with "Deleted only", there are no `row-deleted` rows and the customer is absent.

## Relationships
- Imports `listedIds`, `resetSearch` and `submitSearch` from `tests/support/e2e/steps.ts`. These helpers read the ids of listed rows, submit the filter form and reset the filters.
- Also relies on custom Cypress commands defined elsewhere (`restore`, `loginAs`, `trackNetwork`, `settleNetwork`, `accountOf`, `apiAs`, `step`, `pickOption`). Their definitions are not shown in this file.

## Notes
- The list shows ten rows per page. The inactive check therefore pins the customer with the id filter instead of expecting them on page one (see the in-file comment).
- Elements are targeted through `data-test` attributes: `filter-email`, `filter-id`, `filter-text`, `filter-active`, `filter-deleted`, `list-row` and `row-deleted`.
- The deleted-filter check assumes the seed data has no soft-deleted users.
