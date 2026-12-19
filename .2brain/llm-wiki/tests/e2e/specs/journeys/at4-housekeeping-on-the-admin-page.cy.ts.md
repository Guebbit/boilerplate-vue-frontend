---
source: tests/e2e/specs/journeys/at4-housekeeping-on-the-admin-page.cy.ts
source_sha256: 4c9eceb2d3cc40fafce785759d576b66d7ab12e56e2290ea9f73554e898ed03f
context_sha256: fa94525369c4369e29e33a068cea6a8ca56221a1a6f59f3ffeca31726dc84bed
generated_at: 2026-12-19T06:29:32.344020+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/at4-housekeeping-on-the-admin-page.cy.ts

## Purpose
Cypress end-to-end journey "AT4 · Housekeeping on the admin page". A tenant administrator who is also the installation's operator (the seeded `root` holds both memberships) refreshes the admin overview, filters the platform audit trail (incidents only), and opens, reads and closes the realtime stream. It needs the operator's platform key and is tagged `// requires-module: account, observability`.

## Key elements
- `HealthLike` / `OverviewLike`: local interfaces typing the slices of `GET /observability/health` (queues' parked depth, jobs, outbox `pending`/`dead`) and `GET /observability/metrics/overview` (`figures`) that the test reads.
- `describe('AT4 · ...')` with a `beforeEach` that visits `/en`, calls `cy.restore()`, then visits `/en` again.
- A single `it` that walks through these `cy.step` stages:
  1. **Refresh.** It makes a failed login with `refuseALogin()` so the trail has an incident to show, then runs `cy.loginAs('admin')`. It intercepts the health and overview calls, visits `/en/admin` and clicks `admin-overview-refresh`. It asserts both refreshed calls return 200 and stores the queues, jobs, outbox and figures as aliases.
  2. **Figures.** The `figure-row` count must equal the API's figures and include `users.total`. No row's `dt` may still look like a raw key (`^[a-z-]+\.\w+$`).
  3. **Queues.** The `parked-queue-row` count must match the API's queues, which may be none.
  4. **Jobs.** If the API lists no jobs, `jobs-empty` must exist and no `job-row` may. Otherwise the `job-row` count must match.
  5. **Outbox.** The `outbox-pending` and `outbox-dead` values must equal the API's counts.
  6. **Audit tab.** It filters by `auth.login`, and every row must contain it. It then filters by `no.such.action`, which must give no rows. `search-reset` must bring rows back.
  7. **Realtime.** On `/en/playground/realtime` it connects, checks that the status is `open` and the feed summary mentions `snapshot`, and that no raw `pre` entries show. Ticking the raw-events checkbox must reveal `uptimeSeconds`. It then disconnects and checks that the status is `closed`.

## Relationships
- Imports `refuseALogin` from `tests/support/e2e/steps.ts`, which it uses to create the incident the platform audit trail lists.

## Notes
- The test also calls the Cypress commands `cy.restore`, `cy.loginAs` and `cy.step`. They are not defined in this file or imported by it.
- The page must agree with whatever the API sends. Queues exist only when the broker is enabled (`NODE_RABBITMQ_ENABLED`), which the demo backend and live recipe leave off. Jobs depend on what has run on the stack, and a demo backend records none. The tests therefore branch on the response instead of expecting fixed counts.
- A figure row that still shows its key means a label was renamed in only one repo. The backend key and the frontend `figure.<key>` label must change together.
- The filtered audit rows are asserted inside one retried `should` callback, because the list refetches after the search press and an immediate read could see the old page.
- The raw-events checkbox is checked with `force: true`.
