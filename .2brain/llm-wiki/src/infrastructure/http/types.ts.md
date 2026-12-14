---
source: src/infrastructure/http/types.ts
source_sha256: 890d949bb48b80c172e2f713d943ab86a7d79da43987557d507591fa7c3056d8
context_sha256: 25883133291b74fb7715b2fe7cf193753c92c43a25cca63adaccdc3129a1a1b0
generated_at: 2026-12-14T08:11:04.958489+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/types.ts

## Purpose
Shared type aliases for the HTTP tier. It defines the request and error payload shapes, plus a request-config extension that carries retry-loop guards. The file contains types only, with no runtime code.

## Key elements
- **`AxiosRequestData`**: alias for `unknown`. It is deliberately unconstrained because the generated clients send everything from JSON envelopes to `FormData`.
- **`AxiosResponseErrorData`**: the shape every rejected request is normalized to. It is `Problem` (from `@/types`) plus these optional fields, which `onResponseReject` lifts off the request or response:
  - `requestId`: from the `x-request-id` header.
  - `traceparent`: the W3C trace context header.
  - `method`: the upper-cased HTTP method.
  - `path`: the pathname only, with no origin or query string, so calls to the same route group together.
- **`AxiosResponseErrorBody`**: alias for `unknown`, the raw error response body before normalization.
- **`AxiosRequestConfigWithRetry`**: `AxiosRequestConfig` plus optional guard fields:
  - `_refreshed`: the request has already been through one refresh-and-replay. It is also set on the refresh call itself, so that call's own 401 cannot trigger another refresh.
  - `_steppedUp`: the request has already been through one step-up-and-replay.
  - `_askedBy`: the viewer id the request was first sent for. `onRequest` stamps it and it is kept on every replay. It is absent when nobody was signed in. The file points to `hasAskerLeft` for how it is used.

## Relationships
- **`interceptors.ts`**: the file's module doc names it as a consumer. `onResponseReject` produces the `AxiosResponseErrorData` fields, and `onRequest` stamps `_askedBy`.
- **`step-up.ts`**: sets `_steppedUp`, so it uses the retry-config type.
- **`validate.ts`**: a graph neighbor. The file's content shows no specific interaction with it.
- The session credential's `onUnauthorized` also references these types, according to the module doc. It is not among the listed neighbors.

## Notes
- The two retry guards are independent, one per branch. A request already refreshed may still be stepped up once, and vice versa. Each guard blocks only the attempt it names.
- The guard fields are optional, so normal call sites never set them. Only `onUnauthorized` and `step-up.ts` do.
- `traceparent` is the header both backends expose. The file notes that `x-trace-id` has never actually been sent.
- `method` is absent only when the config carried none, which the file says does not happen through the generated client.
