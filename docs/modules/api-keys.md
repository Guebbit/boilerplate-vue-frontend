---
type: concept
audience: [developer]
group: generic
---

# api-keys

::: tip At a glance
**Owns** — machine-to-machine credential administration: list (with revoke) and mint. No edit, no
detail page — a credential's fields are fixed at mint time.
**Depends on** — nothing. No sibling module's store or schema is imported.
**Breaks if you change** — nothing outside this folder. It is designed to be deleted.
:::

| Fact          | This module                                                                                  |
| ------------- | -------------------------------------------------------------------------------------------- |
| **Subdomain** | `generic` — machine credential management is a solved problem, not a business differentiator |

## Its neighbourhood

`api-keys` sits on no edge of the context map — nothing imports it and it imports nothing.

## The story

Two screens over three of the module's four endpoints (they never read one key) — smaller than webhooks, because there is no `PATCH`: a
credential's name, permissions and expiry are fixed at mint time, so there is nothing to edit and
no detail page either, since a key's fields all fit a list row.

**Minting asks for a fresh session and an expiry.** `POST /api-keys` is a critical step-up, so the
shared [reauth prompt](./account.md) opens before the mint goes through; the form requires an
expiry (in the future and at most one year ahead, the bounds the server enforces), because a key that never
expires never gets rotated. The server also revokes a person's keys in three cases, which show up
here as `Revoked` rows, and the key managers are mailed: they log out everywhere, they reset their
password, or they report an email change as not theirs. A key does not follow its owner otherwise:
a demotion, a deletion request, a staff removal or an erasure leave it working (a ban suspends it),
and the key managers are mailed to replace it; a demotion mails only for keys holding a rule the
owner lost. Losing an authenticator app mails no key manager and changes nothing (the owner gets
the two-factor mail). The one exception is an erasure of a banned owner: their live keys are
revoked with it.

**The revoke question says what a revoke leaves running, and links to what the key did.** Revoking
takes the key's access away and nothing else: a webhook it created keeps running, because it belongs
to the tenant. The question says so, and, to a visitor who may read the audit log (`read:AuditLog`),
adds a link to the audit trail filtered on that key (`audit-credential=sk_<publicPrefix>`). The link
opens in a new tab, so the question stays open, and its note says an empty list does not prove the key
is safe (entries are kept for a limited time and ordinary reads are not recorded). The audit route is
a sibling's, reached by name only when the build ships it (`linkIfRouted`, as the History link does):
no import, and no link without the route or without the permission. A revoke without
`read:AuditLog` works as before.

**Only `admin` holds the `ApiKey` rules today**, through its declared superset of every tenant key — no
preset role names an `ApiKey` rule outright, and there is no wildcard of any kind. `meta.can`
gates both routes on the rule, the same way every other screen in this app does, so the nav entry
and both routes simply disappear for anyone else; nothing here hardcodes a role name.

**The permissions field is free text, not a picker.** the `abilities` of `GET /account` publish CASL
packed rules (`[action, subject]`, wildcards expanded) — but not the permission KEY strings themselves (`read:User`). The
generated vocabulary lists every rule id (`PERMISSION_RULE_IDS`) but not which of them a key can use, so a picker would offer
rules the server refuses. A `v-combobox` (multiple,
chips, no fixed `:items`) is the honest V1; a `422` naming the refused keys (`details.permissions`) lands on the
field directly rather than as a toast.

**The list names each key's owner and says what a revoke sends.** The `Owner` column is the server's
`owner.username` (the account that created the key), or "Account erased" when the account is gone and
the server sends none. A key acts as itself and keeps working when its owner leaves, so the list is
also where it gets replaced: create a new key with what it needs, put it in the program, revoke the
old one. The revoke question says the owner and the other people who manage keys are told by email
(the backend's `api-keys.revoked-by-manager` mail). The create form says the permissions are fixed
once the key exists: there is no edit, only a new key.

**The list sorts on the server** by creation, expiry or last use (the contract's `ApiKeySort`): a header click
writes `sort` into the URL and searches again from page 1. It is the list's only criterion, so there is no filter form.

**The secret-reveal modal is shared with `webhooks` and `personal-tokens`, not copied.** Minting a credential returns a
plaintext secret exactly once, the same shape webhooks' subscription-create/rotate flow already
had — `src/ui/organisms/SecretRevealModal.vue` is the module-agnostic reveal dialog they all
share, with `title`/`intro` as overridable props and a default slot for what else the caller shows with the
secret. The key's dialog uses the slot for a curl line that tries the key on `GET /locales`: the one call of the
API where any valid key answers 200 and an unknown one 401, whatever the key may do (`/config` takes no credential,
and a call per permission would need a table kept by hand). The line is computed from the held secret, so it
lives and dies with the dialog and is never stored, logged or put in a URL.

**A secret nobody saw is said.** When the create page is gone before the answer, the same person is told the key was
made and to revoke it and make a new one. Nothing can show that secret again.

::: tip Deleting this module
Nothing outside `src/modules/api-keys/` references it — no store, no schema, no component beyond
the shared `SecretRevealModal`, which webhooks and `personal-tokens` also use and keep regardless. `rm -rf` the folder
and its line in `src/modules.ts`; the backend module is unaffected.
:::

## Terms

The words this module uses, as it means them.

| Term        | What it means here                                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------------------------------- |
| **API key** | A machine credential a caller uses in place of a session. Its fields are fixed when it is minted.                   |
| **Mint**    | Creating a key. The plaintext secret comes back once, in the reveal dialog, and is never stored here.               |
| **Revoke**  | Ending a key. The list is where it happens; there is no edit page. Its owner and the other key managers are mailed. |
| **Owner**   | The account that created the key. The key does not follow it: it keeps its rules when they leave or change.         |

## State

State, getters and actions are exactly what the setup function of each store returns: `src/modules/api-keys/store.ts`.

Store `api-keys`, from `store.ts` — one `useStructureCrudApi` instance (search only; there is no
`get`/`update`, and no filters beyond the header's sort) behind one `defineStore`. Only what the setup
function returns is listed — an internal ref is not part of the surface.

## Screens

Paths, route names, access and permission per screen: `src/modules/api-keys/routes.ts`; every module's together are in the generated [sitemap](../understand/sitemap.md).

## Wiring

#### Endpoints called

Method, path pattern, response schema and owning module of every operation: `contracts/rest.generated/routes.ts` (rows with `module: "api-keys"`). Auth is in the backend contract.

#### Navigation entries

Entries are declared in `src/modules/api-keys/module.ts`.

## Files

The folder is `src/modules/api-keys/`; each file's own `@module` header says what it is.

## Working on it

```bash
# this module's vitest suites
npm run test:unit -- api-keys

# this module's cypress suites
npm run test:e2e -- --spec 'src/modules/api-keys/tests/e2e/*.cy.ts'

# after the backend changes an endpoint this module calls
npm run regenerate
```

## Deeper in

Nothing in this domain needs a page of its own — the story above is the whole of it.

## Related pages

- [`webhooks`](./webhooks.md) — the module `SecretRevealModal.vue` was promoted out of, and the
  other module minting a one-time credential secret
- [OpenAPI Workflow](../build/openapi-workflow.md) — where the generated request schemas come from
- [Sitemap & Access Control](../understand/sitemap.md) — the `meta.can` gate on both routes here
- [State & Routing](../understand/state-and-routing.md) — the store behind the two screens
