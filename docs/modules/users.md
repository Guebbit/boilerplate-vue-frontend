---
type: concept
audience: [developer]
group: generic
---

# users

::: tip At a glance
**Owns** — user administration: the list, detail, create and edit screens, each behind the
`users.*` rule it needs.
**Depends on** — nothing. A user record exists whether or not anyone is signed in.
**Breaks if you change** — `schemas.ts`. [`account`](./account.md) validates every one of its forms against it.
:::

| Fact          | This module                                                         |
| ------------- | ------------------------------------------------------------------- |
| **Subdomain** | `generic` — A solved problem. Modelling effort here would be waste. |
| **Publishes** | `usersPasswordSchema` · `usersSchema`                               |

## Its neighbourhood

The context map is drawn once, in [the whole map](./start.md#the-whole-map).

- `account` → **published-language** — Validates every form against `usersSchema`/`usersPasswordSchema` — shared field rules, not a shared store.

## The story

Admin screens over one collection, and a barrel whose one current reader wants the field rules.

`usersSchema` and `usersPasswordSchema` are built on the **generated** request schemas rather than
hand-written beside them, so _what makes a valid username_ comes from `openapi.yaml` and cannot
drift from what the server will accept. [`account`](./account.md) imports both, which is why the
arrow points `account → users` and not the reverse.

::: tip The direction is the point
It is the account module that reads this one, not the other way round. A user record exists whether
or not anyone is signed in, so this module depends on nothing — and deleting
[`account`](./account.md) leaves these screens working, while deleting this one leaves that module
validating nothing.
:::

Every screen here declares the `users.*` rule it needs — `read` to list or view, `create` to add,
`update` to edit — so a `support` role that may update an account and not create one gets exactly
the screens it can use. The equivalent self-service actions — profile read, account deletion —
live under [`account`](./account.md). The two never share a screen.

Every role picker (`UserCreate`, `UserEdit`, `UserAccessDialog`) is built from `grantableRoles`, which the `abilities` of `GET /account` publishes: the roles the signed-in caller may assign, computed by the same rule as the `409` the write answers. There is no role list in this repo to drift. The select adds the account's current role so it can still show it, and it is disabled (create: hidden) when the caller may assign none.

`users/create` is declared before `users/:id` for the same reason the products routes are: vue-router
would rank it correctly either way, and a reader should not have to know that.

**Every button follows the row's `actions`**, the server's one flag per endpoint (`update`,
`assignRole`, `revokeRole`, `delete`, `hardDelete`, `restore`, `activate`,
`deactivate`), already counting the caller's keys, the protection of staff accounts and the row's own
state. `UsersList` reads `restore` and `hardDelete` instead of deriving them from `deletedAt`;
`UserAccessDialog` offers the role on `assignRole` (own account included: no rule refuses it) and the
status on whichever of `activate` / `deactivate` fits. A row with a `purgeAt` is an account its owner
asked to delete: it carries an "Erases on {date}" chip that says the moment, in the reader's zone, and its Restore asks for a confirmation first
(erasure is the owner's right under the GDPR; restore only when they asked staff to), while a plain
soft delete keeps the one-click restore. `restore` is false once `purgeAt` has passed. Neither the role nor the status is a field of the edit `PATCH`:
`UserEdit` has an Activate and a Deactivate button, saves the profile first and then calls the role door
(`POST /users/{id}/assign-role`, or `revoke-role` for "no staff role"). If the page was left while the profile
saved, the role is not sent and a message says so; the store's `applyAccessChange` turns a
confirmed role/status choice into those door calls and an `activate` / `deactivate` call. An account
holding no role has nothing for `revoke-role` to take, and the role in force is never sent again (it would
answer `409 USER_ROLE_ALREADY_ASSIGNED`). A door that answers "already so" (restore, activate, deactivate,
the two role ones) has the store read the account again, and it counts as done when the account holds
what was asked; a delete answered `404` is done when the account cannot be read either. `/account` is a
different schema, `Account`, with no `actions`.

The role question of `UserEdit` is a no unless Confirm is pressed: Cancel, Escape and a click beside
it all send nothing. A save, a picture removal and a deactivation act on the person the button was
pressed for, even if the route has moved on. The language pickers of the create, edit and profile
forms name a language the API added at runtime, which has no dictionary entry in this build.

### What the detail page shows

Beside the identity fields, the detail page shows the account's state for whoever may read it
(`read:User`: support, moderator, admin): the date the email was verified (or "Not verified", shown only once
the full record has landed, so a verified account never flashes it), the language, the erasure date of an
account scheduled for deletion, the date two-factor was switched on, the terms version and date accepted, and
the statistics consent as an answer with its date (a refusal is dated too). A tile appears only when its value
exists. Phone and website stay in the edit form (the website must start with `http://` or `https://`, checked
in the form and by the server; the phone has no format), and an email change waiting for confirmation is never sent to
staff. On this page and on Edit, the status of a deleted account reads "Deleted", or "Deleted · Disabled" when
the account is disabled too. In the list such an account has the mark "Deleted", and "Disabled" beside it
when it is disabled too.

Beside the History button, "Personal tokens" opens [`personal-tokens`](./personal-tokens.md)' staff list filtered on
the account (`?owner=<id>`), for a viewer who holds `readAll:PersonalToken`. It reaches the route by name, so the
button is absent in a build without that module.

Edit has a "Remove picture" button, shown when the account has a picture and the row allows `update`. It asks first,
then sends `imageUrl: null` through the same `PATCH` door the owner's own removal uses; a refusal shows in place.

The purchase hold is not here: `orders` owns the held accounts page, its dialog and its badge.

## Terms

The words this module uses, as it means them.

| Term            | What it means here                                                                                                            |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **User**        | The person record, staff-facing. The same row `account` edits from the inside.                                                |
| **Role**        | The named bundle of keys this person holds, e.g. `manager`. A name the API owns; what it ALLOWS is the rules, never the name. |
| **Field rules** | The Zod schemas every user-shaped form validates against. This module’s one export, and the reason `account` depends on it.   |

## State

State, getters and actions are exactly what the setup function of each store returns: `src/modules/users/store.ts`.

The list answers a `UserListItem`, not the whole account: the table's fields, and the full record comes
from the audited detail read. The list view reads with `partial: true`, so a row merges over a full
account the store already holds instead of replacing it, and the detail page still reads the whole
record.

## Screens

Paths, route names, access and permission per screen: `src/modules/users/routes.ts`; every module's together are in the generated [sitemap](../understand/sitemap.md).

## Wiring

#### Endpoints called

Method, path pattern, response schema and owning module of every operation: `contracts/rest.generated/routes.ts` (rows with `module: "users"`). Auth is in the backend contract.

#### Navigation entries

Entries are declared in `src/modules/users/module.ts`. Badges: `UsersList` — live accounts flagged for review (its own list total).

## Files

The folder is `src/modules/users/`; each file's own `@module` header says what it is.

## Working on it

```bash
# this module's vitest suites
npm run test:unit -- users

# this module's cypress suites
npm run test:e2e -- --spec 'src/modules/users/tests/e2e/*.cy.ts'

# after the backend changes an endpoint this module calls
npm run regenerate
```

## Deeper in

Nothing in this domain needs a page of its own — the story above is the whole of it.

## Related pages

- [`account`](./account.md) — the module that imports the field rules
- [OpenAPI Workflow](../build/openapi-workflow.md) — where the generated request schemas come from
- [Sitemap & Access Control](../understand/sitemap.md) — the `admin` gate on every route here
- [State & Routing](../understand/state-and-routing.md) — the store behind the four screens
