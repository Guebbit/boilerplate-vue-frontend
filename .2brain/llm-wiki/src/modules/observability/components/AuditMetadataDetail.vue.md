---
source: src/modules/observability/components/AuditMetadataDetail.vue
source_sha256: 2719662137ed627de9d883de149aaa52d9c3f85a58b10664ca921f43c9f76f47
context_sha256: 2c3134c40f7fb2956130d2ea244b7bf370306fc8e59a6be32955fb257653b24b
generated_at: 2026-12-14T11:03:12.322221+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/components/AuditMetadataDetail.vue

## Purpose
A collapsible detail view for an audit entry's `metadata`. It lists every metadata key with its value, and shows the special `changes` object (field → `{ from, to }`) as its own small table. It is deliberately generic: it reads no action name, so new audited actions display their extra data without changes here. It renders nothing when there is no metadata to show.

## Key elements
- **`metadata` prop** — optional `Record<string, unknown>`, the open object as returned by the API.
- **`open` ref / `regionId`** — toggle state, and a `useId()` value linking the toggle button (`aria-controls`) to the region it opens (`aria-expanded` is set on the button).
- **`display(value)`** — converts any value to text: strings unchanged, `null`/`undefined` shown as `—`, everything else as compact `JSON.stringify`.
- **`isChange(value)`** — type guard: a non-null, non-array object.
- **`changes` (computed)** — rows `{ field, from, to }` built from `metadata.changes`, in API order. Empty if `changes` is missing, is not an object, or has entries that are not objects.
- **`pairs` (computed)** — `{ key, value }` entries for the `<dl>` label/value list. `changes` is excluded only when it produced table rows.
- **Template** — a `v-btn` toggle (`data-test="audit-details-toggle"`, label from the i18n keys for show/hide), a `v-show` region (`data-test="audit-details"`) containing the `<dl>`, and a `<table data-test="audit-changes">` with Field / From / To columns.
- **`size`** — from `useTouchFriendlySize()` (`src/ui/composables/use-touch-friendly-size.ts`); applied to the button.

## Relationships
- Rendered by `src/modules/observability/components/AdminAuditTab.vue`, which presumably supplies each row's metadata. The file itself does not show how it is used.
- Covered by `src/modules/observability/tests/audit-metadata-detail.spec.ts`, which can target the `data-test` hooks above.
- `src/modules/observability/index.ts` is a module neighbor in the graph. The file shows no direct interaction with it.
- Uses `useI18n` for all labels and `useTouchFriendlySize` for button sizing.

## Notes
- The whole component is gated by `v-if="pairs.length > 0 || changes.length > 0"`. Empty or missing metadata renders no markup, including no button.
- The region is hidden with `v-show`, not `v-if`, so it stays in the DOM when collapsed.
- A `changes` value that is not a valid object of objects is not dropped. It appears in the key/value list as JSON.
- If `changes` is a valid object but contains some non-object entries, only the object entries appear in the table. The skipped entries are not shown in the key/value list, since `changes` is filtered out whenever the table has rows.
- Values use `translate="no"` and `break-all` so long or raw values wrap and are not machine-translated.
