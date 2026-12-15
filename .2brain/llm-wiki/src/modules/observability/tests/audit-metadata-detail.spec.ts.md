---
source: src/modules/observability/tests/audit-metadata-detail.spec.ts
source_sha256: d69e9a451334293b94a7ea545372ef6d0b392670bff250ce90eef32dfcf36fad
context_sha256: 4f1189cb76adf85483063611da067760f2218f9086684ed3a34e216076279e0e
generated_at: 2026-12-14T11:05:29.156583+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/audit-metadata-detail.spec.ts

## Purpose
Vitest unit spec for `AuditMetadataDetail.vue`, the generic "what changed" row of an audit entry. It renders every metadata key as a label/value pair and renders `changes` as a before/after table. The component reads no action name, so these tests pin the shape handling rather than any specific audited action.

## Key elements
- `mountDetail(metadata?)` — mounts `AuditMetadataDetail` with `props: { metadata }`, attached to `document.body`, with the `vuetify` and `i18n` plugins.
- `beforeEach` — empties `document.body` and awaits `loadLocale('en')`, so text assertions run against the English locale.
- Test cases:
  - **Empty input:** `undefined` and `{}` render no `[data-test=audit-details-toggle]`.
  - **Toggle:** details start closed (`aria-expanded="false"`, `[data-test=audit-details]` not visible). A click opens them and sets `aria-expanded="true"`.
  - **Key listing:** every key and its value appear in the details text. Arrays are shown as compact JSON, e.g. `["url","description"]`.
  - **`changes` table:** `[data-test=audit-changes]` rows are `[field, before, after]`. An unset side (`null`) shows as `—`. Array values are shown as compact JSON. No `<dl>` is rendered, so the raw `changes` object is not printed twice.
  - **Non-object `changes`:** a value like `'not an object'` gets no table and is printed as an ordinary key inside the `<dl>`.

## Relationships
- `src/modules/observability/components/AuditMetadataDetail.vue` — the component under test. The spec relies on its `data-test` hooks (`audit-details-toggle`, `audit-details`, `audit-changes`), its `aria-expanded` attribute, and its `dl` and `tbody tr` markup.
- `tests/support/unit/wire-modules.ts` — `wireModulesIntoCore()` is called once at module load, before any mount. The spec imports it by a relative path with the `.ts` extension.
- It also imports `i18n` and `loadLocale` from `@/i18n` and `vuetify` from `@/ui/vuetify`.

## Notes
- `wireModulesIntoCore()` runs at import time, so it is not repeated per test.
- Text assertions depend on the `en` locale being loaded in `beforeEach`.
