---
source: openapi.yaml
source_sha256: 9b379b0b91f68d5d9d8ed6bfb3e8fd2460b6b5eefe915d553eecbdf5fc3410ef
context_sha256: d765495ae9bba8e27482b529b89139cfe6f514681e5b052ea6a6233f9a2fa617
generated_at: 2026-12-19T04:19:44.036533+00:00
model: claude-code:claude-sonnet-5-5
---

# openapi.yaml

## Purpose
The bundled OpenAPI 3.1.0 contract ("Boilerplate API", v0.1.0, AGPL-3.0-or-later) for the whole service. It is generated, not hand-edited: the header says it is produced by `npm run contracts:bundle` from a root contract file plus each `src/modules/*/openapi.yaml`. It is meant for codegen (client/server stubs, DTOs, SDKs) across projects and languages.

## Key elements
- **`info.description`**: the API-wide contract, stated once instead of on every operation:
  - **Language**: `Accept-Language` negotiation picks one language per request. It affects user-facing copy and translated fields, never the response shape, status code or `errors[].code`. It falls back to the default language. `Content-Language` and `Vary` report the result. Draft-language previews are allowed for callers with `display:Locale`.
  - **Successes**: no wrapper. Lists are objects (`{ items, meta }` or a named key). `204` has no body. A create returns `201` with `Location`.
  - **Errors**: RFC 9457 `application/problem+json` with `errors[].code` as the machine key. This includes undeclared 404 and 405 answers.
- **Servers**: `http://localhost:3000` (Local) and `https://api.example.com` (Production).
- **Tags**: `System`, `AdminKey` (a shared bearer key as the only sign-in for the empty tier), and `Notes` (the standalone reference module to copy for new domains). `AdminKey` and `Notes` carry `x-family: Core`.
- **System paths visible**, all with `security: []`:
  - `GET /` (`getHealth`): public ping returning `HealthPing`.
  - `GET /config` (`getConfig`): public boot configuration returning `Config`. It is cached with `public, max-age=60`, can answer 304, and has an `x-cache` hint.
  - `GET /livez` (`getLivez`): liveness, with an empty body and no I/O.
  - `GET /readyz` (`getReadyz`): readiness. It returns 200 when booted, not draining and the database is reachable, otherwise 503. The 503 is marked `x-not-problem: true` and uses `no-store`.
  - `GET /.well-known/security.txt` (`getSecurityTxt`): RFC 9116 plain text, published only when a contact and expiry are configured. Otherwise it answers 404.
- **Shared components**: operations reference `#/components/headers/*` (`RequestId`, `CacheControl`, `ContentLanguage`, `Vary`, `RateLimit`, `RateLimit-Policy`, `EntityTag`, `CacheControlNoStore`) and `#/components/responses/*` (`TooManyRequests`, `InternalError`, `ServiceUnavailable`, `NotModified`). They also reference schemas such as `HealthPing` and `Config`.

## Relationships
- `README.md` is the only graph neighbor. This file is the contract it presumably documents. The visible content does not show the nature of the link.
- The per-module `openapi.yaml` sources and the root contract file named in the header feed this file through the bundle script.

## Notes
- **Do not edit by hand.** Change the source specs and re-run `npm run contracts:bundle`.
- The `Accept-Language` header is deliberately not declared per operation. The description is its contract, and clients should set it once in an interceptor.
- **Not-JSON exceptions**: probes, the Prometheus text and `security.txt` are not problem+json. Each is named on its own operation.
- **Server-layer answers**: the HTTP server may answer some statuses itself with no body. These are 400 and 431 before routing, and 408, 413 and 400 mid-request.
- **Per-route language headers**: `/config` and the `/locales` reads set neither `Content-Language` nor `Vary` on success. The two dictionary reads name the path's language in `Content-Language`.
