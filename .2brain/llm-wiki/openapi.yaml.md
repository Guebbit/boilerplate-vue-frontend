---
source: openapi.yaml
source_sha256: a0a87277d06057ba09db205692be0aa89355c3b4d5cffe7ebc3c1bb70a849b9c
context_sha256: fd2a7f893b997774b5e306bab4c8272f74c7cc3600a277690a12bc27c381ef56
generated_at: 2026-12-19T05:57:44.496409+00:00
model: claude-code:claude-sonnet-5-5
---

# openapi.yaml

## Purpose
The bundled OpenAPI 3.1.0 contract for the "Boilerplate API" (version 0.1.0, AGPL-3.0-or-later). It is a generated artifact built by `npm run contracts:bundle` from a root contract file and the per-module `src/modules/*/openapi.yaml` files, and it must not be edited by hand. It is meant to be codegen-oriented, so it can produce client and server stubs, DTOs and SDKs across projects and languages.

## Key elements
- **`info.description`**: the cross-cutting contract that applies to every operation.
  - **Language**: `Accept-Language` is honored on every endpoint. One language is picked per request from the languages switched on in `GET /locales`. It affects user-facing copy and translated fields, such as `title`, `description` and `errors[].message`. It never changes the response shape, the status code or `errors[].code`.
  - **Language headers**: `Content-Language` and `Vary: Accept-Language` report the pick. `GET /config` and the `/locales` reads are language-neutral and set neither header.
  - **Staff draft preview**: a caller with `display:Locale` whose first `Accept-Language` choice is a switched-off language gets draft text. That response is `Cache-Control: private, no-store`.
  - **Successes**: a 2xx returns the resource with no wrapper. Lists are objects, either `{ items, meta }` (`PaginationMeta`) or a named key. An empty answer is `204`. A create is `201` with a `Location` header.
  - **Errors**: every 4xx/5xx is RFC 9457 `application/problem+json` with `type: about:blank`, `title`, `status`, `detail`, `instance` (`urn:uuid:` plus the request id) and an `errors` extension whose `code` is the machine key. This includes unmatched paths (404) and wrong methods (405, with `Allow`).
  - **HTTP server layer**: it may answer 400, 431, 408 and 413 itself, with no body.
- **Servers**: `http://localhost:3000` (Local) and `https://api.example.com` (Production).
- **Tags**: `System`, `Auth`, `Account`, `Antibot`, `ApiKeys`, `Audit`, `Locales`, `Notes`, `Observability`, `Users` and `Webhooks`. All except `System` carry `x-family: Core`.
- **System paths** (all `security: []`):
  - `GET /` (`getHealth`) is a public ping for the client's API-down banner and returns `HealthPing`.
  - `GET /config` (`getConfig`) is the pre-session public configuration (`Config`). It is cached with `public, max-age=60`, has the `x-cache: "max-age: 60"` extension, and can return `304`.
  - `GET /livez` (`getLivez`) is liveness. It has an empty body and does no I/O.
  - `GET /readyz` (`getReadyz`) is readiness. It returns 200 when booted, not draining and able to reach the database. It returns 503 otherwise, marked `x-not-problem: true`.
- **Reusable components** (referenced via `$ref`): headers (`RequestId`, `CacheControl`, `ContentLanguage`, `Vary`, `RateLimit-Policy`, `RateLimit`, `EntityTag`), responses (`TooManyRequests`, `InternalError`, `ServiceUnavailable`, `NotModified`) and schemas (`HealthPing`, `Config`).

## Relationships
- `github/workflows/ci.yml` is the only listed neighbor. This file's header says it is produced by `npm run contracts:bundle`, so CI is the likely place to check that the bundle matches its sources. The visible content does not show how CI uses it.

## Notes
- Edit the sources and re-run `npm run contracts:bundle`. Direct edits will be overwritten.
- The `Accept-Language` header is deliberately not declared on individual operations. The `info.description` is its contract, and clients are expected to set it once in an interceptor.
- Probe-style operations (`/readyz`'s 503) are marked `x-not-problem: true`, because they are non-problem-details answers. The description says the non-JSON answers (probes, the Prometheus text, `security.txt`) are named on their own operations.
- `/readyz` is for load balancers. `/livez` is for container HEALTHCHECK, so a database outage does not restart healthy containers.
- The file is very large (about 476k characters). Search it by `operationId` or path instead of reading it whole.
