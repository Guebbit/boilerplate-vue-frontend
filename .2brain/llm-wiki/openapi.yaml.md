---
source: openapi.yaml
generated_at: 2026-12-14T09:24:29.351193+00:00
model: claude-code:claude-sonnet-5-5
---

# openapi.yaml

## Purpose
The bundled OpenAPI 3.1.0 contract for the "Boilerplate API" (v0.1.0, AGPL-3.0-or-later). It is a generated artifact meant for codegen (client/server stubs, DTOs, SDKs) across multiple projects and languages. The file header says it is produced by `npm run contracts:bundle` and must not be edited by hand.

## Key elements
- **Header/sources**: generated from a shared root OpenAPI file (`openapi.root.yaml`) plus each `src/modules/*/openapi.yaml`.
- **`info.description`**: the cross-cutting contract that is deliberately not repeated per operation:
  - `Accept-Language` negotiation. One language is picked per request from the languages enabled in `GET /locales`. It affects user-facing copy and translated fields such as `errors[].message`, never the response shape or `errors[].code`. Unsupported languages fall back to the default. `Content-Language` and `Vary: Accept-Language` report the pick.
  - Exceptions: language-neutral reads (`GET /config`, `/locales` reads) set neither header. The dictionary reads (`/locales/{locale}/messages`, `/dictionary`) name the language of the path. Staff with `display:Locale` get draft-language answers with `Cache-Control: private, no-store`.
  - Success shapes: no wrapper. Lists are objects, either `{ items, meta }` (`PaginationMeta`) or a named key. `204` means no body. A create returns `201` with `Location`.
  - Errors: RFC 9457 `application/problem+json`, with `type: about:blank`, `title`, `status`, `detail`, `instance` (`urn:uuid:…`) and an `errors` extension carrying the machine `code`. This includes unmatched paths (404) and wrong methods (405 with `Allow`). A few statuses come from the HTTP server layer with no body (400, 431, 408, 413).
- **Servers**: `http://localhost:3000` (Local) and `https://api.example.com` (Production).
- **Tags**: System, Auth, Account, Antibot, ApiKeys, Audit, Locales, Notes, Observability, Users, Webhooks. All except System carry `x-family: Core`.
- **System paths** (all `security: []`):
  - `GET /` (`getHealth`): public ping for the frontend's API-down banner.
  - `GET /config` (`getConfig`): pre-session public config, cached `public, max-age=60`, supports `304`.
  - `GET /livez` (`getLivez`): liveness, empty body, no I/O.
  - `GET /readyz` (`getReadyz`): readiness. Returns 200 when booted, not draining and the DB is reachable, otherwise 503. Marked `x-not-problem: true`.
- **Reusable components** referenced throughout: headers (`RequestId`, `CacheControl`, `ContentLanguage`, `Vary`, `RateLimit-Policy`, `RateLimit`, `EntityTag`), responses (`TooManyRequests`, `InternalError`, `ServiceUnavailable`, `NotModified`), and schemas (`HealthPing`, `Config`).
- Further module paths and components exist beyond the portion visible here.

## Relationships
- **github/workflows/ci.yml**: the CI workflow is a likely place to check that the bundle matches its sources. This is not visible in the file itself.
- **ARCHITECTURE.md, CLAUDE.md, README.md, SECURITY.md**: documentation neighbors. Nothing in the visible portion of the file references them directly.

## Notes
- Do not edit directly. Change the root OpenAPI source or the module `openapi.yaml` files, then re-run `npm run contracts:bundle`.
- `Accept-Language` is intentionally not declared as a parameter on any operation. Clients should set it once in an interceptor.
- Non-problem responses (probes and other non-JSON answers) are flagged on their own operations, for example with `x-not-problem`.
- `x-cache` and `x-family` are custom extensions.
- Do not use `/readyz` as a container HEALTHCHECK. Use `/livez`.
