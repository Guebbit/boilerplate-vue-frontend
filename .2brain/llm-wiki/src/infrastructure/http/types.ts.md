---
source: src/infrastructure/http/types.ts
source_sha256: 890d949bb48b80c172e2f713d943ab86a7d79da43987557d507591fa7c3056d8
context_sha256: 25883133291b74fb7715b2fe7cf193753c92c43a25cca63adaccdc3129a1a1b0
generated_at: 2026-12-14T09:59:03.003107+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/types.ts

## Purpose
Shared type aliases for the HTTP tier. It defines the request and error payload shapes and the config extension that guards against retry loops. It is a types-only module, so it has no runtime behavior.

## Key elements
- `AxiosRequestData` is `unknown`. It is deliberately unconstrained because the generated clients send everything from JSON envelopes to `FormData`.
- `AxiosResponseErrorBody` is `unknown` and represents the raw error response body before normalization.
- `AxiosResponseErrorData` is the shape every rejected request is normalized to. It is `Problem` (from `@/types`) plus these optional fields:
  - `requestId`, from the `x-request-id` header.
  - `traceparent`, the W3C trace context header.
  - `method`, the upper-cased HTTP method.
  - `path`, the pathname only, with no origin or query string, so calls to the same route group together.
- `AxiosRequestConfigWithRetry` is `AxiosRequestConfig` plus the retry-guard fields. All are optional, so normal call sites never set them:
  - `_refreshed` marks a request that has already been refreshed and replayed once. It is also set on the refresh call itself, so that call's own 401 cannot trigger another refresh.
  - `_steppedUp` marks a request that has already been stepped up and replayed once.
  - `_askedBy` is the viewer id the request was first sent for. `onRequest` stamps it and it is kept on every replay. It is absent when nobody was signed in.

## Relationships
- `interceptors.ts` is named in the module doc as a consumer of these types. The doc says `onResponseReject` lifts `requestId`, `traceparent`, `method` and `path` into `AxiosResponseErrorData`, and that `onRequest` stamps `_askedBy`.
- `step-up.ts` is one of the only two places that set the retry-guard fields, per the doc comment on `AxiosRequestConfigWithRetry`. It uses `_steppedUp`.
- `validate.ts` is a graph neighbor, but this file's content shows no specific interaction with it.

## Notes
- The two guards are independent. A request that was refreshed once can still be stepped up once, and vice versa. Each guard blocks only the attempt it names.
- The `traceparent` doc comment says both backends expose `traceparent` and never `x-trace-id`, which nothing here has ever sent.
- The `_askedBy` doc comment points to `hasAskerLeft` for how it is used.
- The session credential's `onUnauthorized` and `index.ts` are also named in the module doc as referencing these types, but they are not graph neighbors of this file.
