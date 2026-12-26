---
source: src/modules/observability/tests/admin-audit-tab.spec.ts
source_sha256: 2c2f5217e32684d68ab424248b319619622cc00ce8f4157ff91a17d1c0ab98e2
context_sha256: 698f1b9e47bce72b2eb636efc6cdf45c77cab5fb7d5c0f0810d76cc90126cc5a
generated_at: 2026-12-24T23:42:09.651164+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/admin-audit-tab.spec.ts

## Purpose
Vitest spec for `AdminAuditTab.vue`, the self-fetching audit-trail tab. It covers what `use-audit-trail.spec.ts` does not. That means the initial load on mount, the `target` prop reaching the request, and the filter form re-fetching through the same `endpoint`. It also covers the target and flag filters and the target column, and the file goes on to test correlation ids.

## Key elements
- `wireModulesIntoCore()`: called at module load, before anything else runs.
- `vi.mock('@api', …)`: a partial mock. It keeps the real exports, because the component also reads the contract's `ListAuditEntriesOutcome` at runtime. It replaces `listObservabilityAuditEntries` and `listAuditEntries` with `vi.fn` stubs that resolve an empty page (`EMPTY_PAGE`) wrapped by `contractResponse(...)`.
- `router`: a memory-history router mounting the real module routes (`collectModuleRoutes(enabledModules)`) under `/:locale`. Target links can therefore resolve to real pages.
- `mountTab({ endpoint, target? })`: creates and activates a fresh Pinia. The copy buttons toast through the notifications store, so it needs one. It mounts `AdminAuditTab` with the vuetify, i18n, pinia and router plugins.
- `SAMPLE_FLAG` (`'sampleFlag'`): a flag that no module owns. It shows the tab works for any declared flag.
- `beforeEach`: clears mocks, calls `registerAuditFlags([SAMPLE_FLAG])`, and pushes `/en/audit`. The tab writes its state to the route query, so a real current route is required. It then loads the `en` locale and merges the `audit-flag` label for the sample flag.
- `chooseFlag(wrapper)`: finds the `VSelect` whose label is "Flag" and sets its model with `emitOn(select, 'update:modelValue', …)`. Vuetify's select has no native control to drive.
- `rowOn(targetType?, targetId?, actorCredentialId?)`: builds one audit row fixture.
- `mountWith(items)`: queues one `listAuditEntries` response built with `contractBody(schemas.ListAuditEntriesResponse, …)`, then mounts the tenant tab.
- Test groups visible:
  - **endpoint selection**
    - `platform` calls `listObservabilityAuditEntries` and `tenant` calls `listAuditEntries`, each on mount.
    - A `target` is passed to the tenant request.
    - The platform trail ignores `target` and renders neither `filter-target` nor `filter-flag`.
  - **the filter form**: submitting the search re-fetches with `actor` and `page: 1`.
  - **target and flag filters (tenant)**
    - The pre-filled target is editable and is then searched on.
    - A chosen flag is sent.
    - Reset clears both target and flag.
    - The flag select appears only when a module declared a flag.
    - A flag named in the `audit-flag` query param is sent only if declared.
    - An undeclared flag is dropped, while `audit-actor` is still honoured.
  - **the target column**
    - A `user` target renders as `user e46df72f`, an `<a>` linking to `/en/users/<id>`.
    - A target type with no page, such as `api_key`, renders as a `<span>`.
    - A row with no target renders no `audit-target` cell.
  - **the correlation ids**: begins at the end of the visible content.

## Relationships
- `src/modules/observability/components/AdminAuditTab.vue`: the component under test.
- `tests/support/unit/mounted-vm.ts`: provides `emitOn`, used to drive the Vuetify select.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`, which wires modules into the core before the router and `enabledModules` are used.
- `tests/support/unit/orval-fixture-schema.ts`: provides `contractResponse` and `contractBody`. These build mock API payloads from the generated `@api/schemas` response schemas.
- Also depends on `@/i18n`, `@/ui/vuetify`, `@/kernel/audit-flags`, `@/kernel/registry` and `@/modules`.

## Notes
- The flag assertions on reset and on an undeclared flag check `not.toHaveProperty('flag')` on the last call's argument. The reason given in the file is that `flag` is not in every build's contract, so it is checked by key.
- Tests chain promises (`flushPromises().then(...)`) and return them instead of using `async`/`await`.
