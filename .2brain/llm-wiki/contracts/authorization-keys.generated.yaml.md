---
source: contracts/authorization-keys.generated.yaml
source_sha256: 43f8c5364f425173b5dbf30624b7c6163d0e2b06a543db0354febd9b2a5fbf5f
context_sha256: fdbf8ca9ef8a4b924ba77e247d5a983b27cc451877d412356f38bfb10d5f2bac
generated_at: 2026-12-24T23:12:05.533841+00:00
model: claude-code:claude-sonnet-5-5
---

# contracts/authorization-keys.generated.yaml

## Purpose
The single bundle of every permission rule and permission set in the app. It is generated, not hand-edited. `npm run regenerate` splices it from one fragment per owning module (`src/modules/<name>/authorization.yaml`) plus a root residual for app-level `core` rules. `--check`, wired into `complete`, fails the build if the bundle drifts from those fragments. The file is committed with identical bytes in `boilerplate-node-backend` and `boilerplate-php-laravel-backend`.

## Key elements
- **`version: 1`**: schema version.
- **`actions`**: the action vocabulary: `read`, `create`, `update`, `delete`, `ban`, `assign`, `readAll`, `updateAll`, `deleteAll`, `write`. Module fragments add their own `actions:` at a marker. `manage` is deliberately absent, because there are no wildcards.
- **`implies`**: staff verbs answer the plain check. `readAll` implies `read`, `updateAll` implies `update`, `deleteAll` implies `delete`, and `write` implies `read`.
- **`scopes`**: `tenant` (content belonging to one tenant) and `platform` (shared operational data across tenants). A caller resolves to exactly one.
- **`stepUp`**: re-authentication windows in seconds, `critical: 300` and `sensitive: 900`. A rule can carry `stepUp: critical | sensitive`, which `requirePermission` enforces.
- **`rules`**: the list of rules. Each has `action`, `subject`, `module`, `scope` and `description`, and may also have `conditions`, `stepUp` or `credential`. A rule's id is `<action>:<subject>` and is unique.
  - Visible examples are `read:Translation` and `update:Translation`, both owned by `core` with `tenant` scope.
- **Permission sets and roles**: three layers are described. A rule is one action on one subject. A permission set (e.g. `NoteDisplay`) bundles rules per module. A role is a list of sets, declared in a separate roles file (`authorization-roles.yaml` per the file's own comments).
- **`conditions`** (documented): a filter fragment on a rule. The only placeholder is `$caller.<field>`, e.g. `userId: $caller.id`. Field names are the model's own, and each backend maps them to its columns. `tenantId: $caller.tenantId` is injected by the resolver for every tenant rule and is never written here.
- **`credential`** (documented): `false` or `{ notFor: [api_key | personal_token] }` limits which credential kinds can hold a rule.

## Relationships
- `CLAUDE.md` and `docs/modules/notes.md` are its graph neighbors. The visible content references `Note` (`readAll:Note`) and `NoteDisplay` as examples, which relates to the notes module documentation.
- The file's comments say that `npm run regenerate` and `npm run gen:api` derive other generated outputs from it (a step-up constants file and a permission-vocabulary file). These are described in comments only and are not graph neighbors.

## Notes
- Don't edit it directly. Introduce a verb, rule or set in the owning module's fragment.
- The file's comments say it is excluded from the formatters via `.prettierignore` and a dprint config, as is the OpenAPI lint config. Two formatters over a shared artefact would silently fork it.
- Naming convention: an own-rows condition goes on the plain verb (`read` means "my rows"). A staff rule that reaches every row of a subject that customers or guests also have a rule on uses the `All` verbs. Acts (`assign`, `ban`) and staff-only subjects stay plain.
- **Invariant:** a tenant rule can never be satisfied by a platform-scope caller, nor a platform rule by a tenant-scope caller. This is why `scope` is a field and not a naming convention.
- Roles are data and can be created at runtime. Rules are code and can't be invented, and assignment validates against this file.
- A rule with a `stepUp` tier, and any platform rule, can't be minted into a credential.
- Narrow reads carry `deletedAt: null` where soft delete hides rows from the audience. Wide staff reads do not, so staff can still see and restore those rows.
- Modules that only hold a user's own things (e.g. `account`) have no staff rules, on purpose.
- The `Translation` rules are owned by `core` rather than `locales`, because the translation port they guard is used by every module writing translatable content.
