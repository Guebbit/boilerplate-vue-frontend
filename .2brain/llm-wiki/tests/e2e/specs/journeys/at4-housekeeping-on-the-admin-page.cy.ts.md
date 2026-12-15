---
source: tests/e2e/specs/journeys/at4-housekeeping-on-the-admin-page.cy.ts
generated_at: 2026-12-14T11:48:30.954396+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/at4-housekeeping-on-the-admin-page.cy.ts

## Purpose
Cypress end-to-end journey "AT4 · Housekeeping on the admin page". It covers an administrator who also holds the operator membership (the seeded `root`). The story refreshes the admin overview, filters the platform audit trail (incidents only), and opens, reads and closes the realtime stream. It requires the `account` and `observability` modules and the operator's platform key.

## Key elements
- `HealthLike` / `OverviewLike`: local interfaces for the slices of `GET /observability/health` (queues with `parked`, `jobs`, `outbox` with `pending`/`dead`) and `GET /observability/metrics/overview` (`figures` with `key`/`value`) that the test reads.
- `beforeEach`: visits `/en`, calls `cy.restore()`, then visits `/en` again.
- Single test, "refreshes, filters the platform audit trail and drives the stream", organised in `cy.step` blocks:
  - **Overview refresh:** intercepts the health and overview calls, clicks `admin-overview-refresh`, expects 200 for both, and stores the queues, jobs, outbox and figures as Cypress aliases.
  - **Figures:** a `figure-row` per figure, including `users.total`. No row's `dt` may still look like a raw key (a regex check for renamed labels).
  - **Queues:** the number of `parked-queue-row` elements equals the number of queues sent.
  - **Jobs:** `job-row` count equals the jobs sent. If there are none, `jobs-empty` must exist and no `job-row` may.
  - **Outbox:** `outbox-pending` and `outbox-dead` text equals the API's counts.
  - **Audit tab:** filters by action `auth.login` (all rows must contain it), then `no.such.action` (no rows), then resets and rows return.
  - **Realtime:** goes to `/en/playground/realtime`, connects, expects status `open` and a `snapshot` summary, and checks that no raw `<pre>` log shows until the raw-events checkbox is ticked. The `pre` then contains `uptimeSeconds`. It disconnects and expects status `closed`.

## Relationships
- Imports `refuseALogin` from `tests/support/e2e/steps.ts`. It is called before `cy.loginAs('admin')` to create a failed login, so the incidents-only audit trail has an entry to show.

## Notes
- The page must match whatever the API sent, whichever way. Queues exist only when the broker is enabled (`NODE_RABBITMQ_ENABLED`), which the demo backend and live recipe leave off. Jobs depend on what has run on the stack, and a demo backend records none.
- A figure row showing its raw key means a label was renamed in only one repo. The backend key and the frontend `figure.<key>` label must change together.
- The audit list assertion after filtering is a single retried `should` callback, because the list refetches after the submit press and an immediate read could see the old page.
