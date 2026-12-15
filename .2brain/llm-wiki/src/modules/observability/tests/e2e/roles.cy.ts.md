---
source: src/modules/observability/tests/e2e/roles.cy.ts
source_sha256: d8aba8fe22b9083f9bae61e219025e47f5628e89cda543e0de708251a3e30bd6
context_sha256: d3b9fdbd1aaf4586ad3d85087598aa4466738aa4261861580ddc6cf9e8ae15e2
generated_at: 2026-12-14T11:06:27.650744+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/e2e/roles.cy.ts

## Purpose
Cypress end-to-end spec that checks which personas may open the observability module's pages (admin, realtime playground, audit trail). For each persona, the browser's behavior must match what that persona's own rules say. The spec is co-located with the module, so deleting the module deletes its sweep.

## Key elements
- `sweepRoles('observability', [...])`: the only call in the file. It takes the module name and a list of cases.
- Case fields: `name`, `route`, `can`, `menuHref`, `pageRoot`.
- Cases defined:
  - `administration`: route `/en/admin`, permission `['read', 'ObservabilitySnapshot']`, page root `#admin-page`.
  - `realtime`: route `/en/playground/realtime`, permission `['read', 'ObservabilitySnapshot']`, page root `#realtime-playground-page`.
  - `audit trail`: route `/en/audit`, permission `['read', 'AuditLog']`, page root `#audit-log-page`.
- In each case, `route` and `menuHref` are the same path.

## Relationships
- Imports `sweepRoles` from `tests/support/e2e/role-sweep.ts`. That helper holds the sweep logic, and this file only supplies the case list (per the module doc comment).

## Notes
- The file holds data only. The checking behavior lives in the helper, so changes to how pages and buttons are verified belong there.
- The `administration` and `realtime` cases share the `ObservabilitySnapshot` read permission. The audit page uses `AuditLog`.
