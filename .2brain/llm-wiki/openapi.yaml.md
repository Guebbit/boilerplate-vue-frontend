---
source: openapi.yaml
source_sha256: 7ec65d54cff8a2311c569d035ca46350b9e02b4c5f987a169a6f103c51b4efb3
context_sha256: ec4229e6cb0f7d57f394e34385d22cc98dd35126b974693883a79a1a08adbac1
generated_at: 2026-12-24T23:13:32.666546+00:00
model: claude-code:claude-sonnet-5-5
---

# openapi.yaml

## Purpose
The bundled OpenAPI 3.1.0 contract ("Boilerplate API", v0.1.0, AGPL-3.0-or-later) for the whole service. It is meant to be stable and codegen-friendly, for client/server stubs, DTOs and SDKs across projects and languages. The file is generated and must not be edited by hand. Its header says it comes from `npm run contracts:bundle`, which bundles a shared root contract with the per-module `src/modules/*/openapi.yaml` files.

## Key elements
- **`info.description`** is the API-wide contract. Individual operations don't repeat these rules.
  - **Language:** every endpoint honours `Accept-Language`. One language is picked per request from the languages switched on in `GET /locales`. It affects only user-facing copy (translated fields such as `title` and `description`, and `errors[].message`), never the response shape, status code or `errors[].code`. Unknown or switched-off languages fall back to the default. `Content-Language` and `Vary: Accept-Language` report the pick.
  - **Staff draft preview:** a caller with `readAll:Locale` whose first `Accept-Language` choice is a switched-off language gets draft text. That answer is `Cache-Control: private, no-store`.
  - **Successes:** a 2xx returns the resource with no wrapper. Lists are objects, either `{ items, meta }` (`meta` is `PaginationMeta`) or a named key. `204` has no body. A create returns `201` with a `Location` header.
  - **Errors:** every application 4xx/5xx is RFC 9457 `application/problem+json`. `type` is always `about:blank`, `detail` is translated, `instance` is `urn:uuid:<request id>`, and the `errors` extension carries a machine `code`. This includes unmatched paths (404) and wrong methods (405 with `Allow`).
  - **Server-layer statuses:** the HTTP server may answer 400, 431, 408 and 413 itself with no body.
  - **Accept-Language header:** it is deliberately not declared per operation, because clients set it once in an interceptor.
- **Servers:** `http://localhost:3000` (Local) and `https://api.example.com` (Production).
- **Tags:** `System`, `AdminKey` (family Core; the empty tier's single shared bearer-key sign-in) and `Notes` (family Core; the small, standalone reference domain to copy for new modules).
- **System paths visible in the shown portion** (all `security: []`):
  - `GET /` (`getHealth`): public ping returning `HealthPing`, used for the frontend's API-down banner.
  - `GET /config` (`getConfig`): pre-session public config (`Config` schema, with support address and per-module members such as `operator`). It is cached `public, max-age=60` and has a `304` response.
  - `GET /livez` (`getLivez`): process liveness with an empty body and no I/O.
  - `GET /readyz` (`getReadyz`): readiness (booted, not draining, database reachable). Its 503 is marked `x-not-problem: true` and uses `CacheControlNoStore`.
  - `GET /.well-known/security.txt` (`getSecurityTxt`): RFC 9116 `text/plain`, published only when a security contact and expiry are configured, otherwise 404.
- **Shared components** are referenced via `$ref`: the headers `RequestId`, `CacheControl`, `ContentLanguage`, `Vary`, `RateLimit-Policy`, `RateLimit` and `EntityTag`, and the responses `TooManyRequests`, `InternalError`, `ServiceUnavailable` and `NotModified`.

## Relationships
- Documentation neighbors (`README.md`, `CLAUDE.md`, `docs/index.md`, `docs/modules/admin-key.md`, `docs/modules/notes.md`) describe this contract and its modules. The `AdminKey` and `Notes` tags match the `admin-key` and `notes` module docs.
- `asyncapi.yaml` is the sibling contract. It is presumably the event-side counterpart, but this file doesn't show how they interact.

## Notes
- Do not edit by hand. Change the shared root contract or the module `openapi.yaml` files, then run `npm run contracts:bundle`.
- Operations carry custom extensions such as `x-cache`, `x-family` and `x-not-problem`.
- Non-JSON answers (probes, Prometheus text, `security.txt`) are documented on their own operations. Everything else follows the problem+json error rule.
- `GET /config`, the `/locales` reads and any read that says so on its own route are the same for every caller. They set neither `Content-Language` nor `Vary` on success. The two dictionary reads (`/locales/{locale}/messages` and `/dictionary`) set `Content-Language` to the path's language.
