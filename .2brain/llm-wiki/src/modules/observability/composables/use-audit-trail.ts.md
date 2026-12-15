---
source: src/modules/observability/composables/use-audit-trail.ts
source_sha256: 14943afa01b9335d0a5a5c346cc0e0b5d954ecf1ab74bd72e8b64a04dafdfc53
context_sha256: fd72b78d5074595ebe2a9399c7f704e1979ef3daf14e401b9ff4fe8a707ba9d5
generated_at: 2026-12-14T11:03:46.290316+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/composables/use-audit-trail.ts

## Purpose
A self-contained composable that fetches one page of an audit trail for `AdminAuditTab.vue`. A single `endpoint` argument selects between two contract-backed reads. As a result, the platform dashboard's audit tab, a record's own history and the site-wide audit page share the same pagination and error handling instead of each keeping a copy. It follows the pattern of `useAdminObservability`.

## Key elements
- `AuditEndpoint` (`'platform' | 'tenant'`): selects the trail.
  - `platform` is the installation-wide log (`GET /observability/audit`, permission `read:ObservabilitySnapshot`).
  - `tenant` is the tenant-scoped log (`GET /audit`, permission `read:AuditLog`, for `manager`/`support`/`moderator`/`admin`).
- `UseAuditTrailReturn`: the return shape.
  - `entries`, `total` and `pages` are computed refs.
  - `loading` and `error` are refs.
  - `fetchPage` loads a page.
- `useAuditTrail(endpoint)`: the composable.
  - It wraps the chosen API call in `useAsyncAction` from `@guebbit/vue-toolkit`.
  - The call is `listObservabilityAuditEntries` for `platform` and `listAuditEntries` for `tenant`.
  - The endpoint is fixed for the composable's lifetime.
- `entries`: `data.items`, or `[]` before anything has loaded.
- `total`: `data.meta.totalItems`, or `0`. This counts every row matching the filters, not just the page.
- `pages`: `data.meta.totalPages`, or `0`.
- `fetchPage(filters?)`: runs the action and resolves with `undefined`. It never rejects.

## Relationships
- `src/modules/observability/types.ts`: provides `AdminAuditFilters`, the filter and paging input.
- `src/infrastructure/utils/errors.ts`: `getErrorMessage` is passed as `resolveError` to turn failures into the `error` string.
- `src/modules/observability/components/AdminAuditTab.vue`: the consumer the composable exists for. It reads the state refs and calls `fetchPage`.
- `src/modules/observability/index.ts`: part of the observability module, which can expose the composable.
- `src/modules/observability/tests/use-audit-trail.spec.ts`: the spec for this composable.

## Notes
- Failures land in `error` rather than being thrown. The intent is that a dead audit endpoint shows an error panel instead of blanking the page.
- The fallback error message comes from `translate('admin-page.error-load-audit')`.
- `since` and `until` are converted with `new Date(...).toISOString()`. `datetime-local` values carry no timezone, but the contract expects an ISO instant. Values that are already ISO pass through unchanged.
- The two branches build their arguments differently.
  - `platform` forwards only `actor`, `action`, `outcome`, `since`, `until`, `page` and `pageSize`.
  - `tenant` spreads all of `filters`, which also carries `flag`. It then normalizes `target` and `credential` to `undefined` when empty.
  - `target`, `credential` and `flag` exist on the tenant trail only.
  - `flag` is passed through as-is. It is absent when none is chosen, and its type is `never` on a build whose contract declares no flag.
- Other imports (`AuditEntryItem` from `@types`, the two list calls from `@api`, and `translate` from `@/i18n`) are not part of the module's listed neighbors.
