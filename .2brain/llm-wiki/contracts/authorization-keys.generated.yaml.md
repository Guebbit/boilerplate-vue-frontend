---
source: contracts/authorization-keys.generated.yaml
generated_at: 2026-12-14T09:20:54.129455+00:00
model: claude-code:claude-sonnet-5-5
---

# contracts/authorization-keys.generated.yaml

## Purpose
The single catalogue of every permission rule and permission set in the app. It is generated (`npm run regenerate`) by splicing one fragment per owning module (`src/modules/<name>/authorization.yaml`) with a root residual for app-level `core` rules. `--check`, wired into `complete`, fails the build if the bundle drifts from its fragments. The file is committed byte-identical in `boilerplate-node-backend` and `boilerplate-php-laravel-backend`. Its principle is "roles are data, permissions are code": roles can be created at runtime, but rules cannot be invented, and assignment validates against this file.

## Key elements
- **`version`**: schema version (`1`).
- **`actions`**: the action vocabulary: `read`, `create`, `update`, `delete`, `ban`, `assign`, `display`, `admin`. `manage` and `write` are deliberately absent. Each module's own `actions:` is joined in at a marker.
- **`implies`**: staff actions that also answer plain ones. `display` implies `read`. `admin` implies `update` and `delete`. This lets one query serve both the own-rows rule and the staff rule.
- **`scopes`**: `tenant` and `platform`. A caller resolves to exactly one. A tenant rule is never satisfied by a platform caller, and the reverse.
- **`stepUp`**: tier windows in seconds, `critical: 300` and `sensitive: 900`. A rule may carry `stepUp: critical | sensitive`, and `requirePermission` then demands a recent sign-in.
- **`rules`**: the rule list. Each has `action`, `subject`, `module`, `scope`, `description`, and optional `conditions`, `stepUp` and `credential`. The visible rules cover:
  - `Locale`: `read` (with `active: true`), `display`, `create`, `update`, `delete`.
  - `Translation` (owned by `core`): `read`, `update`.
  - `User`: `read`, `create`, `update` and more, which continue past the visible portion.
- **Conditions**: filter fragments. `$caller.<field>` is the only placeholder syntax, with no expression language.
- **`credential: false`**: marks a rule that an API key cannot be minted with.

## Relationships
- Per-module fragments (`src/modules/<name>/authorization.yaml`) are the source for this bundle; the file is never edited directly.
- The neighbouring docs (`docs/modules/locales.md`, `users.md`, `notes.md`, `api-keys.md`, `account.md`, `observability.md`, `docs/operate/admin-dashboard.md`, `docs/reference/contracts.md`, `docs/reference/glossary.md`) describe the modules and concepts whose rules and vocabulary appear here. The `account` module is explicitly rule-less, and `api-keys` relates to the `credential` flag.
- `npm run regenerate` also writes a step-up file from `stepUp`, and `npm run gen:api` turns the vocabulary into generated permission-vocabulary code for the backend and the frontend.

## Notes
- Do not hand-edit it. A verb, rule or set is introduced in its owning module fragment, never in the bundle.
- Neither repo's formatter touches it. It is excluded in `.prettierignore` and the dprint configuration, because two formatters over one shared artefact would fork it silently.
- There are no `self` or `any` names. "Own rows" is a condition such as `userId: $caller.id`. Staff doors are separate actions (`display` vs `read`, `admin` vs `update`/`delete`).
- Tenancy is not written in rules. The resolver injects `tenantId: $caller.tenantId` into every tenant-scope rule.
- `deletedAt: null` appears only on narrow reads. Staff wide reads still see soft-deleted rows so they can restore them.
- A rule with a `stepUp` tier, or a platform rule, is never mintable on an API key.
- Condition field names are the model's own, and each backend maps them to its own columns.
- `Translation` is owned by `core`, not `locales`, so removing `locales` does not remove the ability to gate rewording.
