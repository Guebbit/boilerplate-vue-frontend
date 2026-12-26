---
source: contracts/authorization-keys.generated.yaml
source_sha256: 58c7dea16a438b33c32bc70fe6fc684c0327b1b4b2bcb8755c8db1c60fadeffa
context_sha256: d7779c9789b99f2f3b544fad324bfcffb9ebdba12e59022a7a7bd352810e9019
generated_at: 2026-12-24T23:22:26.605989+00:00
model: claude-code:claude-sonnet-5-5
---

# contracts/authorization-keys.generated.yaml

## Purpose
The single bundle of every permission rule and permission set in the app. It is generated, not hand-edited: `npm run regenerate` splices it from one fragment per owning module plus a root residual for app-level `core` rules. `--check` (wired into `complete`) fails the build if the bundle drifts from its fragments. The file is committed with identical bytes in `boilerplate-node-backend` and `boilerplate-php-laravel-backend`, so it is a shared artefact between the two backends.

## Key elements
- **`version: 1`**: schema version of the file.
- **`actions`**: the action vocabulary: `read`, `create`, `update`, `delete`, `ban`, `assign`, `readAll`, `updateAll`, `deleteAll`, `write`. Each module's own `actions:` are joined in at a marker. `manage` is deliberately not an action, and there are no wildcards.
- **`implies`**: staff actions that also answer a plain action (`readAll`→`read`, `updateAll`→`update`, `deleteAll`→`delete`), plus the customer's `write`→`read`.
- **`scopes`**: `tenant` and `platform`. A caller resolves to exactly one.
- **`stepUp`**: re-authentication windows in seconds (`critical: 300`, `sensitive: 900`). A rule may carry `stepUp: critical | sensitive`, and `requirePermission` enforces it.
- **`rules`**: the rule list. Each rule has `action`, `subject`, `module`, `scope`, `description`, and optional `conditions`, `stepUp` and `credential`. Its id is `<action>:<subject>` and must be unique. The visible entries are the `Locale` rules (`read` with `active: true`, `readAll`, `create`, `update`, `delete`).
- **Three layers**: rule → permission set (a named bundle per module, declared beside the rules) → role (a list of sets only, with no level, rank or wildcard). Roles are listed in a separate roles file.
- **`conditions`**: CASL-style filter fragments. `$caller.<field>` is the only placeholder, for example `userId: $caller.id`. Tenancy (`tenantId: $caller.tenantId`) is injected by the resolver, not written in the file.
- **`credential`**: `false` or `{ notFor: [api_key | personal_token] }` limits which credential kinds may hold a rule.

## Relationships
- Per-module authorization fragments are the source of truth. `npm run regenerate` produces this file from them.
- `npm run regenerate` also generates a step-up module from `stepUp`.
- `npm run gen:api` turns the action vocabulary into a generated permission-vocabulary file and the frontend's copy.
- Role assignment validates against this file.
- `docs/modules/account.md` and `docs/modules/api-keys.md` cover modules affected by the own-rows and `credential` rules. `docs/reference/contracts.md` and `docs/reference/glossary.md` document the contract and its terms. `CLAUDE.md` and `openapi.yaml` are listed neighbours.

## Notes
- Do not edit it by hand. Add a verb, rule or set in its owning module fragment.
- The file is excluded from the formatters in both repos so the byte-identical copies cannot fork. The same exclusion applies to the Spectral config, for the same reason.
- Invariant: a tenant rule can never be satisfied by a platform-scope caller, and a platform rule can never be satisfied by a tenant-scope caller. Platform operators are not super-members.
- Roles are data and may be created at runtime. Rules are code and cannot be invented at runtime.
- `All` marks the staff door. The plain verb is the caller's own or public rows, and `readAll`, `updateAll` and `deleteAll` reach every row. Acts such as `create`, `assign` and `ban` stay plain.
- `write` is the customer's own add, change and remove. It implies `read` and never stands in for `update` or `delete`.
- Rules with a `stepUp` tier, and platform rules, can never be minted into a credential, because a credential cannot re-authenticate.
- Modules that only hold a person's own things (such as `account`) have no staff rule. They may still declare own-rows `read` and `write` rules.
- The `deletedAt: null` condition is on narrow reads only. Staff wide reads still see soft-deleted rows so they can restore them.
- The condition field names are the model's, not the storage's. Each backend maps them to its own columns.
