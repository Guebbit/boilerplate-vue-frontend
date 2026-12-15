---
source: tests/unit/infrastructure/utils/forms.spec.ts
generated_at: 2026-12-14T12:24:39.108277+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/forms.spec.ts

## Purpose
Vitest unit tests for the form-body helpers in `src/infrastructure/utils/forms.ts`. They cover how form values are turned into API request bodies: empty fields are cleared or omitted according to the target zod schema, unchanged fields are diffed against a loaded record, uploads are split from clears, and null values are filtered out.

## Key elements
- **`translated`**: a local zod schema shaped like a generated translated-record body. It is a `translations` record of locale to nullable strict object, and the object's `description` is `nullish`. It is defined locally because the tests target the schema's shape, not a specific module's body.
- **`shapeBody` tests**
  - A cleared (`''`) field becomes `null` when the schema allows it. This includes the pattern-guarded `locale` field, which refuses `''` by pattern rather than `minLength`.
  - An emptied field with no clear spelling is omitted. The test uses `CreateWebhookSubscriptionBody`.
  - `''` is kept where the schema accepts it. The test uses `CreateLocaleEntryBody`.
  - Undefined keys are never emitted.
  - Keys the schema doesn't know pass straight through, for example a `Blob` in `imageUpload`.
  - With a baseline (PATCH), fields equal to the loaded record are omitted. `''`, undefined and null count as the same value. Arrays are compared deeply. A value the record had that the form emptied becomes `null`.
  - Nested objects: a removed locale stays `null`. Each nested object is diffed against its own baseline, and unchanged parts are dropped.
  - The shaped body passes `patch.safeParse`.
- **`toRequestBody` test**: `toRequestBody('UpdateUserByIdBody', …)` loads the named schema and returns a promise that resolves to the shaped body.
- **`uploadThenClear` tests**
  - With no nulls, it makes a single `upload` call and returns that result.
  - With nulls, it strips them from the upload and sends them afterwards in a separate `clear` call. It returns the clear result.
  - If the upload rejects, `clear` is not called and the error propagates.
- **`omitNulls` tests**: among the listed keys, null values are dropped and non-null values are kept. Keys outside the list are ignored.

## Relationships
- This file has no graph neighbors.
- Imports `shapeBody`, `toRequestBody`, `uploadThenClear` and `omitNulls` from `src/infrastructure/utils/forms.ts` (imported as `@/infrastructure/utils/forms.ts`), which is the code under test.
- Uses generated schemas from `@api/schemas`: `UpdateUserByIdBody`, `CreateWebhookSubscriptionBody`, `CreateLocaleEntryBody` and `UpdateWebhookSubscriptionBody`.
- Uses `zod` to build the local `translated` schema.

## Notes
- The header comment `// requires-module: locales, users, webhooks` marks the generated API modules these tests depend on. They need those modules' schemas to exist.
- `uploadThenClear` is tested with `vi.fn` mocks for `upload` and `clear`.
