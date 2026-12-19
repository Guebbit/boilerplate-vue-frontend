---
source: tests/unit/infrastructure/utils/forms.spec.ts
generated_at: 2026-12-19T06:40:45.240063+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/forms.spec.ts

## Purpose
Vitest unit tests for the form-body helpers in `src/infrastructure/utils/forms.ts`: `shapeBody`, `toRequestBody`, `uploadThenClear` and `omitNulls`. They pin down how form values become API request bodies. That covers how cleared fields are spelled, how a PATCH is diffed against the loaded record, and how nulls are split out of multipart uploads.

## Key elements
- **`translated`**: a local zod strict-object schema. It models a generated translated-record body: `translations` is a record of locale to a nullable strict object with `title` and `description`. It is local because the tests target the generic schema-shape rule, not one module's body.
- **`shapeBody` tests**, using schemas from `@api/schemas`:
  - An emptied field becomes `null` if the schema allows it (`phone`). A pattern-guarded field such as `locale` also becomes `null`.
  - An emptied field with no clear spelling is omitted. The case is `CreateWebhookSubscriptionBody.description`.
  - `''` is kept where the schema accepts it (`CreateLocaleEntryBody.value`).
  - `undefined` keys are never emitted.
  - Keys the schema doesn't know pass through untouched (for example a `Blob`).
  - With a baseline (PATCH), fields equal to the loaded record are omitted. `''`, `undefined` and `null` count as the same value. A clear is sent only if the record had a value. Arrays are compared deeply.
  - Nested objects: a removed locale stays `null`, and each nested object is diffed against its own baseline.
  - The result of `shapeBody` passes `patch.safeParse`.
- **`toRequestBody` test**: given a schema name (`'UpdateUserByIdBody'`), it loads that schema and shapes the body asynchronously. The test checks it resolves to `{ phone: null }`.
- **`uploadThenClear` tests**: with no nulls, it makes a single upload call and returns its result. If there are nulls, they are removed from the upload payload and sent afterwards in a separate `clear` call, whose result is returned. If the upload rejects, `clear` is never called and the error propagates.
- **`omitNulls` tests**: for the listed keys only, it drops null values and keeps non-null ones. Keys outside the list are ignored (a null value there is not dropped).

## Relationships
No graph neighbors are listed. The file imports `src/infrastructure/utils/forms.ts` (the code under test, via the `@/` alias), `@api/schemas` (generated request-body schemas used as fixtures), `zod` and `vitest`.

## Notes
- The header comment `// requires-module: locales, users, webhooks` shows the tests depend on schemas from those modules. `UpdateUserByIdBody`, `CreateWebhookSubscriptionBody`, `CreateLocaleEntryBody` and `UpdateWebhookSubscriptionBody` come from them.
- The tests assert behavior against real generated schemas, so schema changes in those modules can break them.
