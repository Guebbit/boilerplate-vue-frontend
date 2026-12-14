---
source: openapi.yaml
source_sha256: 9b379b0b91f68d5d9d8ed6bfb3e8fd2460b6b5eefe915d553eecbdf5fc3410ef
context_sha256: e4378e01a16831c99b1d827678e25cb3f5070b43b03154cbb0e1fb0fe4794306
generated_at: 2026-12-14T07:36:41.907700+00:00
model: claude-code:claude-sonnet-5-5
---

# openapi.yaml

## Purpose
The bundled OpenAPI 3.1.0 contract for the "Boilerplate API" (version 0.1.0, AGPL-3.0-or-later). It is generated, not hand-edited: the header says it is produced by `npm run contracts:bundle` from a root contract file and per-module `src/modules/*/openapi.yaml` files. It is meant to be codegen-oriented, for client/server stubs, DTOs and SDKs across projects and languages.

## Key elements
- **`info.description`**: the cross-cutting contract that applies to every operation, and which operations intentionally do not repeat:
  - **Language**: `Accept-Language` is honoured on every endpoint, with one language picked per request from the languages enabled in `GET /locales`. It affects user-facing copy and translated fields (`title`, `description`, `errors[].message`). It never changes the response shape, the status code or `errors[].code`. `Content-Language` and `Vary: Accept-Language` report the pick.
  - **Staff draft-language exception**: callers with `display:Locale` whose first `Accept-Language` choice is a switched-off language get draft text. Those answers carry `Cache-Control: private, no-store`.
  - **Successes**: a 2xx returns the resource unwrapped. Lists are objects (`{ items, meta }` with `PaginationMeta`, or a named key such as `{ methods }`). An empty answer is `204`. A create is `201` with a `Location` header.
  - **Errors**: 4xx and 5xx responses are RFC 9457 `application/problem+json` with an `errors` extension whose `code` is the machine key. This includes unmatched paths (404) and wrong methods (405 with `Allow`).
- **`servers`**: `http://localhost:3000` (Local) and `https://api.example.com` (Production).
- **`tags`**: `System`, `AdminKey` (x-family Core) and `Notes` (x-family Core).
- **Paths visible in this excerpt** (all in the `System` tag):
  - `GET /` (`getHealth`): public ping, returns `HealthPing`.
  - `GET /config` (`getConfig`): public boot configuration, returns `Config`, `x-cache: "max-age: 60"`, supports `304`.
  - `GET /livez` (`getLivez`): liveness, empty body, no I/O.
  - `GET /readyz` (`getReadyz`): readiness. It returns 200 when booted, not draining and the database is reachable, otherwise 503 with `x-not-problem: true` and no-store caching.
  - `GET /.well-known/security.txt` (`getSecurityTxt`): RFC 9116 file as `text/plain`. It is published only when a security contact and an expiry are configured, otherwise it answers 404.
- **Shared components** (via `$ref`): headers (`RequestId`, `CacheControl`, `CacheControlNoStore`, `ContentLanguage`, `Vary`, `RateLimit-Policy`, `RateLimit`, `EntityTag`), responses (`TooManyRequests`, `InternalError`, `ServiceUnavailable`, `NotModified`) and schemas (`HealthPing`, `Config`).

## Relationships
- `CLAUDE.md` and `README.md` are its graph neighbors. Nothing in the visible content references either file directly.

## Notes
- **Do not edit by hand.** Change the source contract files and rerun `npm run contracts:bundle`.
- The `Accept-Language` header is deliberately not declared per operation. The description is its contract, and clients are expected to set it once in an interceptor.
- Operations that have no user-facing words (`/config`, the `/locales` reads) set neither `Content-Language` nor `Vary` on success. The dictionary reads name the path's language in `Content-Language`.
- Probe-style routes (`/livez`, `/readyz`) are not meant for the same job. `/livez` suits container HEALTHCHECKs, and `/readyz` suits load balancer probes.
- Public System operations use `security: []`, so they need no auth. The `AdminKey` tag describes a shared key sent as a bearer token.
- The HTTP server layer can answer a few statuses with no body, outside the application: 400 and 431 before routing, and 408, 413 and 400 mid-request.
