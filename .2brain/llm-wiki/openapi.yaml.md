---
source: openapi.yaml
source_sha256: 43a2c266c2fad5f6d5d633597e1160c19eeab463faf31e44f394888f4a8cad8b
context_sha256: ce59cc77fd31c2bfec929808aac7d3f3702cf6ca7d995dbe8627fe02d517f61e
generated_at: 2026-12-24T23:23:33.923351+00:00
model: claude-code:claude-sonnet-5-5
---

# openapi.yaml

## Purpose
The bundled OpenAPI 3.1.0 contract for the "Boilerplate API" (version 0.1.0, AGPL-3.0-or-later). It is a generated artifact, built by `npm run contracts:bundle` from a root contract file and each `src/modules/*/openapi.yaml`. Its stated aim is a stable, codegen-oriented contract for client and server stubs, DTOs and SDKs across projects and languages. The file says not to edit it by hand.

## Key elements
- **`info.description`** holds the API-wide conventions, which are not repeated per operation:
  - **Language:** every endpoint honours `Accept-Language`. One language is picked per request from the languages enabled in `GET /locales`. The language affects user-facing copy and translated fields such as `errors[].message`, `title` and `description`. It never changes the response shape, the status code or `errors[].code`. Missing wording falls back to the default language, one message at a time.
  - **Language headers:** `Content-Language` and `Vary: Accept-Language` are set on translated answers. Reads with no language-specific words, such as `GET /config` and the `/locales` reads, set neither, so a shared cache keeps one copy. The two dictionary reads name the path's language in `Content-Language`.
  - **Draft previews:** a caller with `readAll:Locale` whose first `Accept-Language` choice is a switched-off language gets that draft language. The answer carries `Cache-Control: private, no-store` and is never stored by the server.
  - **Successes:** 2xx answers return the resource unwrapped. Lists are objects, either `{ items, meta }` (`meta` is `PaginationMeta`) or a named key. An empty answer is `204`. A create is `201` with a `Location` header.
  - **Errors:** every 4xx and 5xx from the application is RFC 9457 `application/problem+json`. `type` is always `about:blank`. `instance` is `urn:uuid:` plus the request id. The `errors` extension carries the machine `code`. This includes undeclared 404 and 405 (with `Allow`). The HTTP server layer may answer some statuses itself with no body: 400, 431, 408 and 413.
- **`servers`:** `http://localhost:3000` (Local) and `https://api.example.com` (Production).
- **`tags`:** System, Auth, Account, Antibot, ApiKeys, Audit, Locales, Notes, Observability, PersonalTokens, Users and Webhooks. Every tag except System carries `x-family: Core`.
- **System paths** (the only paths visible in the shown portion):
  - `GET /` (`getHealth`): public ping, returns `HealthPing`.
  - `GET /config` (`getConfig`): public boot configuration, returns `Config`. It sets `x-cache: "max-age: 60"`, `Cache-Control: public, max-age=60`, and can answer 304.
  - `GET /livez` (`getLivez`): liveness, empty body, no I/O.
  - `GET /readyz` (`getReadyz`): readiness. It returns 200 when the instance has booted, is not draining and can reach the database. Otherwise it returns 503.
- **Shared components:** operations reference `#/components/headers/*` (`RequestId`, `CacheControl`, `ContentLanguage`, `Vary`, `RateLimit-Policy`, `RateLimit`, `EntityTag`) and `#/components/responses/*` (`TooManyRequests`, `InternalError`, `ServiceUnavailable`, `NotModified`). These headers and responses are reused across operations.

## Relationships
- **Generation:** the header comment names its sources as a root contract file and the per-module `src/modules/*/openapi.yaml` files. Changes belong in those sources, followed by a re-bundle.
- **Neighbors:** `docs/reference/contracts.md` is the likely reference for contract conventions, and the description also points to a responses reference for the success shape. `docs/modules/account.md` likely covers the Account tag. `contracts/authorization-keys.generated.yaml` is a generated contract sibling. `ARCHITECTURE.md`, `CLAUDE.md` and `README.md` are likely general project documentation. The visible content does not show how any of these interact with this file.

## Notes
- The file is large (about 500K characters). Operations reuse shared header and response components instead of inlining them.
- `Accept-Language` is deliberately not declared as a parameter on any operation. Clients are expected to set it once in an interceptor. The `info.description` paragraph is that header's contract.
- `/livez` is for container HEALTHCHECK and `/readyz` is for load balancers. The `/readyz` description warns against using `/readyz` as a container HEALTHCHECK, since a database blip would restart healthy containers.
- Public operations declare `security: []`.
