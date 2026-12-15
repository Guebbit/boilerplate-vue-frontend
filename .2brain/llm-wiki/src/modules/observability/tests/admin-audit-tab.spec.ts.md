---
source: src/modules/observability/tests/admin-audit-tab.spec.ts
source_sha256: e4c5fd1806b9d2ee6ac495369dcd85209cac485750db53be40d802d96ec32a01
context_sha256: 698f1b9e47bce72b2eb636efc6cdf45c77cab5fb7d5c0f0810d76cc90126cc5a
generated_at: 2026-12-14T11:04:50.862774+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/admin-audit-tab.spec.ts

## Purpose
Vitest spec for `AdminAuditTab.vue`, the self-fetching audit-trail tab. It covers what `use-audit-trail.spec.ts` does not: mounting fires the initial load, the `target` prop reaches the request, and the filter form's search re-fetches through the same `endpoint`. It also covers the target column and correlation ids rendering.

## Key elements
- `wireModulesIntoCore()`: called at top level to wire modules into the core before the tests run.
- `vi.mock('@api', ...)`: a partial mock. It keeps the real exports (the component also reads the `ListAuditEntriesOutcome` object at runtime) and replaces `listObservabilityAuditEntries` and `listAuditEntries`. Both resolve `EMPTY_PAGE` by default, built with `contractResponse` against the generated response schemas.
- `router`: a memory-history router with the real module routes (`collectModuleRoutes(enabledModules)`) under `/:locale`, so target links resolve to real pages.
- `mountTab({ endpoint, target? })`: creates and activates a fresh Pinia, since the copy buttons toast through the notifications store. It then mounts `AdminAuditTab` with the vuetify, i18n, pinia and router plugins.
- `SAMPLE_FLAG` (`'sampleFlag'`): a flag no module owns. It is registered through `registerAuditFlags` and given the English label "Sample flag" under `audit-flag`.
- `beforeEach`: clears mocks, registers the sample flag, pushes `/en/audit` (the tab writes its state into the route query), loads the `en` locale and merges the flag label.
- `chooseFlag(wrapper)`: finds the `VSelect` labelled "Flag" and emits `update:modelValue` with the sample flag via `emitOn`, because Vuetify's select has no native control to drive.
- `rowOn(...)` and `mountWith(items)`: build an audit row (optionally with target type/id and `actorCredentialId`) and mount the tenant trail with a one-shot `contractBody` response.
- Test groups:
  - **endpoint selection**: `platform` calls `listObservabilityAuditEntries` and `tenant` calls `listAuditEntries`, each once on mount. The tenant request starts with the given `target`. On the platform trail, `target` is ignored and neither the target nor the flag filter is shown.
  - **the filter form**: submitting a search re-fetches with `actor` and `page: 1`.
  - **the target and flag filters (tenant trail)**:
    - The pre-filled target can be edited and then searched.
    - A chosen flag is sent with the request.
    - Reset clears both target and flag.
    - The flag select only appears when a module declared a flag.
    - A flag named in the URL (`audit-flag`) is sent only if a module declared it. Other URL params such as `audit-actor` still apply.
  - **the target column**: a record with a page renders `type shortId` as a link (e.g. `user e46df72f` → `/en/users/<id>`). A type with no page renders a plain `SPAN`. A row with no target renders no `audit-target` cell.
  - **the correlation ids**: begins at the end of the visible content and is not described here.

## Relationships
- `src/modules/observability/components/AdminAuditTab.vue`: the component under test, mounted for both endpoints.
- `tests/support/unit/mounted-vm.ts`: provides `emitOn`, used to drive the Vuetify select.
- `tests/support/unit/orval-fixture-schema.ts`: provides `contractResponse` and `contractBody`, which build mock API responses validated against the generated schemas (`@api/schemas`).
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`, which wires modules into the core before the tests run.

## Notes
- It queries by `data-test` attributes (`filter-target`, `filter-flag`, `search-reset`, `audit-target`) plus `input[type=text]` and `form`.
- The reset test checks that `flag` is absent by key (`not.toHaveProperty('flag')`), because `flag` is not in every build's contract.
- Tests chain promises with `flushPromises()` rather than using `async`/`await`.
