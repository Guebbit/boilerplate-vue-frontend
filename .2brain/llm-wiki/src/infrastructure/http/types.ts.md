---
source: src/infrastructure/http/types.ts
source_sha256: 283ecdd2390a004b60072e7b0865f31c1567a88f7b1b71ecd3a06f6d05f85a07
context_sha256: 25883133291b74fb7715b2fe7cf193753c92c43a25cca63adaccdc3129a1a1b0
generated_at: 2026-12-29T05:52:26.088943+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/types.ts

## Purpose
Shared type aliases for the HTTP tier. It defines the request and error payload shapes and the config extension that guards against retry loops. Several files in the tier reference these types: `interceptors.ts`, the session credential's `onUnauthorized`, and `index.ts`.

## Key elements
- **`AxiosRequestData`**: `unknown`. It is left unconstrained because the generated clients send everything from JSON envelopes to `FormData`.
- **`AxiosResponseErrorData`**: `Problem` (from `@/types`) plus fields lifted off the request or response, which Faro uses to name the error. None of these travel in the body.
  - `requestId`: from the `x-request-id` header.
  - `traceparent`: the W3C trace context header. Both backends expose it, and `x-trace-id` is never sent.
  - `method`: the upper-cased HTTP method of the failed request.
  - `path`: the pathname only, with no origin or query string. This groups calls to the same route regardless of caller-supplied ids.
- **`AxiosResponseErrorBody`**: `unknown`. This is the raw error body before normalization.
- **`AxiosRequestConfigWithRetry`**: `AxiosRequestConfig` plus optional underscore-prefixed markers:
  - `_refreshed`: the request has already been through one refresh-and-replay. It is also set on the refresh call itself, so that call's own 401 can't trigger another refresh.
  - `_steppedUp`: the request has already been through one step-up-and-replay.
  - `_noReread`: marks a write whose lost answer must not set off the re-read of what is on screen. The caller handles the loss itself, and those reads would count as the person acting.
  - `_askedBy`: the viewer id the request was first sent for. It is stamped by `onRequest` and kept on every replay. It is absent when nobody was signed in. See `hasAskerLeft`.
  - `_askedFrom`: the page visit the request was asked from, kept on every replay. `onRequest` stamps an empty one, and a sign-out arrives stamped with the page of the press. See `hasPageChanged`.

## Relationships
- `interceptors.ts` is named as a consumer of these types. The doc comments say `onRequest` stamps `_askedBy` and `_askedFrom`, and `onResponseReject` builds the `AxiosResponseErrorData` fields.
- `step-up.ts` sets `_steppedUp` on `AxiosRequestConfigWithRetry`. The file notes that only the session credential's `onUnauthorized` and `step-up.ts` set the retry guards.
- `validate.ts` is a graph neighbor, but nothing in this file shows how it interacts with these types.

## Notes
- The two guards, `_refreshed` and `_steppedUp`, are independent. A request already refreshed once may still be stepped up once, and vice versa. Each blocks only the attempt it names.
- All retry-config fields are optional, so normal call sites never set them.
- `AxiosResponseErrorData` fields other than the `Problem` ones are optional. `requestId` is absent when unsent, and `method` is absent only when the config carried none.
