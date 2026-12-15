---
source: tests/e2e/specs/journeys/at5-audit-filters.cy.ts
source_sha256: a50036d2e160444727c0dc68913ccec23fe6c4a2422077de8eaf0a6dafba5c41
context_sha256: fa94525369c4369e29e33a068cea6a8ca56221a1a6f59f3ffeca31726dc84bed
generated_at: 2026-12-14T11:48:44.380202+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/at5-audit-filters.cy.ts

## Purpose
Cypress end-to-end journey "AT5" that checks each filter on the `/en/audit` page. It first creates known audit data: an admin edits a user's phone, and a login with a wrong password fails. It then applies each filter and asserts on the text of the rows themselves, because the page has no other handle. The file is tagged `requires-module: account, observability, users`.

## Key elements
- `UserLike`: a local interface with `id`. It types the `/users/search` responses.
- `search()`: clicks `[data-test=search-submit]` and calls `cy.settleNetwork()` to wait for the trail to answer.
- The single `describe`/`it` block, with a `beforeEach` that runs `cy.visit('/en')` and then `cy.restore()`. The `it` runs these steps in order:
  - **Setup:** the admin PATCHes the `user` account's phone, then the test waits for an `admin.user.updated` audit row. A `POST` to `/account/login` with a wrong password then creates a `failure` row.
  - **action:** every row contains `admin.user.updated`.
  - **actor:** every row contains the admin's id.
  - **outcome:** `Failure` rows all contain "failure". `Success` rows never do.
  - **credential:** the key `sk_nosuchkey` leaves no rows, and reset brings the rows back.
  - **since / until:** `2099-01-01T00:00` as `since` and `2020-01-01T00:00` as `until` each leave no rows. `since` is cleared before `until` is tested.
  - **reset:** the rows come back.

## Relationships
- Imports `auditHas` from `tests/support/e2e/steps.ts`. The test calls it with the edited user's id and the action name before it opens the audit page, so the page is only visited once that audit row exists.
- It also relies on custom Cypress commands defined elsewhere: `restore`, `accountOf`, `apiAs`, `loginAs`, `trackNetwork`, `settleNetwork`, `step`, `pickOption`. Their definitions are not in this file.

## Notes
- The API-key filter is only checked for an empty result. The header comment says the key's own rows are read in `in7-a-key-has-limits`.
- The failed-login row is created with a raw `cy.request` and `failOnStatusCode: false`. The API URL comes from `cy.env(['apiUrl'])`.
- The outcome check for `Success` only asserts that no row contains "failure". It does not require any rows to be present.
- Filters are located by `data-test` attributes: `filter-action`, `filter-actor`, `filter-outcome`, `filter-credential`, `filter-since`, `filter-until`, `search-submit`, `search-reset`, and `list-row`.
