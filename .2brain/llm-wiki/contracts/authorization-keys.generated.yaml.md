---
source: contracts/authorization-keys.generated.yaml
source_sha256: da08a58e3c57efc5a9e692363a3f838825afffea4a2523ba60f3a6ae3b3508b1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T05:55:50.217059+00:00
model: claude-code:claude-sonnet-5-5
---

# contracts/authorization-keys.generated.yaml

## Purpose
The single, generated catalogue of every permission rule and permission set in the app. `npm run regenerate` splices it from per-module fragments (`src/modules/<name>/authorization.yaml`) plus a root residual for app-level `core` rules. It is committed byte-identical in `boilerplate-node-backend` and `boilerplate-php-laravel-backend`, so both backends share one authorization vocabulary. Role assignment validates against this file rather than free-form strings.

## Key elements
- `version`: schema version (`1`).
- `actions`: the action vocabulary: `read`, `create`, `update`, `delete`, `ban`, `assign`, `display`, `admin`. `manage` and `write` are deliberately absent, and there are no wildcards. Each module's own `actions:` is joined in at a marker.
- `implies`: maps staff actions to the plain actions they also answer. `display` implies `read`. `admin` implies `update` and `delete`.
- `scopes`: `tenant` and `platform`. A caller resolves to exactly one.
- `stepUp`: re-authentication windows in seconds, `critical: 300` and `sensitive: 900`. A rule can carry `stepUp: critical | sensitive`.
- `rules`: the rule list. Each entry has `action`, `subject`, `module`, `scope`, `description` and optional `conditions`. The id is `<action>:<subject>` and is unique. Visible rules cover `Locale` (module `locales`), `Translation` (module `core`) and the start of `User` (module `users`).
- Optional rule fields documented in comments: `conditions`, `stepUp` and `credential: false`.
- Permission sets (e.g. `NoteDisplay`) are described as bundles of rules per module.

## Relationships
No graph neighbors are listed, so no dependency-graph interactions are recorded for this file. Its own comments mention other artefacts (per-module fragments, a roles file, generated TypeScript outputs, formatter exclusions), but these are not graph neighbors.

## Notes
- Do not edit by hand. Introduce verbs, rules and sets in the owning module fragment. `--check`, wired into `complete`, fails the build if the bundle drifts.
- Roles are data and permissions are code. Roles can be created at runtime, but rules cannot.
- Core invariant: a tenant rule is never satisfied by a platform-scope caller, and a platform rule is never satisfied by a tenant-scope caller.
- Names never contain `self` or `any`. "Own rows" is a condition such as `userId: $caller.id`. Staff doors use `display` and `admin`, and `read`, `update` and `delete` mean the caller's own rows.
- Conditions use only the `$caller.<field>` placeholder, with no expression language. Field names are the model's, and each backend maps them to its own columns.
- Tenant-scope rules get `tenantId: $caller.tenantId` injected by the resolver, so it is never written in the file.
- `deletedAt: null` appears on narrow reads only, so staff can still see and restore soft-deleted rows.
- Rules with a `stepUp` tier, and platform rules, cannot be minted into API keys. `credential: false` also blocks minting.
- Modules whose rows are only the caller's own things (e.g. `account`) have no rules.
- `Translation` is a separate subject from `Locale` and from the translated entity. It is owned by `core` so it survives removal of `locales`.
