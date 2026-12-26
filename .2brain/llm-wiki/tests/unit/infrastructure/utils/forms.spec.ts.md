---
source: tests/unit/infrastructure/utils/forms.spec.ts
source_sha256: 089c2ec4df71936a6b9d34ac7c7d4590bd84e069e4b338bfe973d0f1722f53fa
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:56:43.757263+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/forms.spec.ts

## Purpose
Vitest unit tests for the form-body helpers in `src/infrastructure/utils/forms.ts`: `shapeBody`, `toRequestBody`, `uploadThenClear` and `omitNulls`. They pin down how form values are turned into API request bodies. That covers when an emptied field is sent as `null`, when it is omitted, and how PATCH bodies are diffed against a loaded record.

## Key elements
- **`translated`**: a local zod strict-object schema. It is a `translations` record of locale to either a nullable strict object (`title`, nullable `description`) or `null`. It stands in for the shape the generator gives a translated record, so the generic schema-shape rule is tested without tying it to one module.
- **`describe('shapeBody')`**: uses `schemas.UpdateUserByIdBody` as the PATCH schema. Cases:
  - An emptied nullable field (`phone`) becomes `null`.
  - A pattern-guarded field (`locale`) also becomes `null`.
  - An emptied field with no clear spelling is omitted. The test uses `CreateWebhookSubscriptionBody.description`.
  - `''` is kept where the schema accepts it (`CreateLocaleEntryBody.value`).
  - `undefined` keys are never emitted.
  - Keys the schema doesn't know pass through unchanged (a `Blob` under `imageUpload`).
  - The output passes `patch.safeParse`.
- **Baseline (PATCH) cases**:
  - Fields equal to the baseline are omitted.
  - `''`, `undefined` and `null` count as the same empty value.
  - A value emptied against a non-empty baseline becomes a `null` clear.
  - Arrays are compared deeply (`UpdateWebhookSubscriptionBody.eventTypes`).
- **Nested object cases**: a removed locale stays `null`. Nested objects are diffed against their own baseline, and unchanged children are dropped.
- **`describe('toRequestBody')`**: given a schema name (`'UpdateUserByIdBody'`), it loads that schema and shapes the body. The test expects a promise resolving to `{ phone: null }`.
- **`describe('uploadThenClear')`** (with `vi.fn` upload and clear callbacks):
  - With no nulls, it makes a single upload call and returns its result.
  - With nulls, it uploads the body without them, then calls `clear` with the nulls and returns the clear result.
  - If the upload rejects, `clear` is not called and the error propagates.
- **`describe('omitNulls')`**: for the listed keys it drops `null` values and keeps non-null ones. Keys outside the list are ignored: they are neither dropped nor kept in the result.

## Relationships
- Tests `src/infrastructure/utils/forms.ts`.
- Takes real generated schemas from `@api/schemas`: `UpdateUserByIdBody`, `CreateWebhookSubscriptionBody`, `CreateLocaleEntryBody` and `UpdateWebhookSubscriptionBody`.
- Uses `zod` directly for the local `translated` schema.
- No graph neighbors are recorded.

## Notes
- The `// requires-module: locales, users, webhooks` header says the tests depend on those API modules' generated schemas being present.
- Several expectations depend on the real schema definitions. If those schemas change, such as a field becoming nullable, the expected `null` or omitted spelling changes with them.
