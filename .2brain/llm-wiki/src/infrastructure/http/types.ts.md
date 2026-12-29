---
source: src/infrastructure/http/types.ts
source_sha256: 5cb08409c32a2da14d2887cb5abb0b81914cede3d539ada6e6112b5fa53650ed
context_sha256: 25883133291b74fb7715b2fe7cf193753c92c43a25cca63adaccdc3129a1a1b0
generated_at: 2026-12-29T05:07:55.732404+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/types.ts

## Purpose
Shared type aliases for the HTTP tier. It defines the request and error payload shapes, plus a request-config extension that carries retry-loop guards and replay metadata. The types are shared by the interceptors, the session credential's `onUnauthorized`, `step-up.ts` and `index.ts`.

## Key elements
- **`AxiosRequestData`**: an alias for `unknown`. It is deliberately unconstrained because the generated clients send everything from JSON envelopes to `FormData`.
- **`AxiosResponseErrorData`**: the shape every rejected request is normalized to. It is the contract's `Problem` plus these optional fields:
  - `requestId`, from the `x-request-id` header.
  - `traceparent`, the W3C trace context header. The file says `x-trace-id` is never sent.
  - `method`, the upper-cased HTTP method.
  - `path`, the pathname only, with no origin or query string, so calls to the same route group together.
  - These fields are lifted off the request and response by `onResponseReject` so Faro can name the error.
- **`AxiosResponseErrorBody`**: an alias for `unknown`. It is the raw error body before normalization.
- **`AxiosRequestConfigWithRetry`**: `AxiosRequestConfig` extended with optional internal fields:
  - `_refreshed`: the request has already been through one refresh-and-replay. It is also set on the refresh call itself, so that call's own 401 cannot trigger another refresh.
  - `_steppedUp`: the request has already been through one step-up-and-replay.
  - `_askedBy`: the viewer id the request was first sent for. It is stamped by `onRequest`, kept on replays, and absent when nobody was signed in. It relates to `hasAskerLeft`.
  - `_askedFrom`: the page visit the request was first sent from. It is stamped by `onRequest`, kept on replays, and relates to `hasPageChanged`.

## Relationships
- `interceptors.ts` is named in the module doc as a consumer. `onRequest` stamps `_askedBy` and `_askedFrom`, and `onResponseReject` builds `AxiosResponseErrorData`.
- `step-up.ts` uses the retry config. The file says `step-up.ts` and the session credential's `onUnauthorized` are the only code that sets the guards.
- `validate.ts` is a graph neighbor. Nothing in this file shows how it uses these types.
- The file imports `AxiosRequestConfig` from `axios` and `Problem` from `@/types`.

## Notes
- The two guards are independent. A request already refreshed once may still be stepped up once, and vice versa. Each guard blocks only the attempt it names.
- All the guard and stamp fields are optional, so normal call sites never set them.
- `AxiosRequestData` and `AxiosResponseErrorBody` are both plain `unknown`, so consumers must narrow them.
