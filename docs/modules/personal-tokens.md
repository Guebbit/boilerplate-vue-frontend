---
type: concept
audience: [developer]
group: generic
---

# personal-tokens

::: tip At a glance
**Owns** — a person's own tokens for their scripts (list, revoke, create), and the staff list of everyone's tokens
(find, revoke). No edit, no detail page: a token's fields are fixed once it exists.
**Depends on** — nothing. No sibling module's store or schema is imported.
**Breaks if you change** — the `users` detail page's "Personal tokens" button and the audit trail link, which reach
this module and `observability` by route name only. The mails about tokens link to the own-tokens page.
:::

::: warning Outside the e-commerce standard
The shops checked (Shopify, Magento, WooCommerce, Medusa) give customers no personal tokens; developer platforms
(GitHub, GitLab) do. They are here on purpose, as a proof of concept. The rules of a token are the backend's:
[its module page](https://github.com/Guebbit/boilerplate-node-backend/blob/core/docs/modules/personal-tokens.md).
:::

| Fact          | This module                                                                            |
| ------------- | -------------------------------------------------------------------------------------- |
| **Subdomain** | `generic` — personal access tokens are a solved problem, not a business differentiator |

## Its neighbourhood

`personal-tokens` sits on no edge of the context map — nothing imports it and it imports nothing.

## The story

Two screens are the person's own, one is staff's.

| Screen     | Route name            | Rule                    | What it does                                        |
| ---------- | --------------------- | ----------------------- | --------------------------------------------------- |
| Own list   | `PersonalTokensList`  | `read:PersonalToken`    | Server-paged and sorted; revoke                     |
| New token  | `PersonalTokenCreate` | `create:PersonalToken`  | Picks permissions, sets an expiry, shows the secret |
| Everyone's | `PersonalTokensAll`   | `readAll:PersonalToken` | Adds the owner; search by token or owner; revoke    |

**The permissions are picked from a list, never typed.** The form reads what a new token may hold on every mount
(`GET /account/personal-tokens/options`, never cached: a role or a second factor changes the answer). The select
groups the rules by subject; the groups holding a rule the viewer has over their own records come first, marked
"(your own only)". The list only helps the form: the server checks every creation again, and a refused rule is named on
the field. The second-factor line appears while the account's staff rules wait for an authenticator app.

**Creating asks for a fresh session and an expiry**, as `api-keys` does: the shared [reauth prompt](./account.md) opens
before the request goes through, and the latest date is the server's `maxExpiresAt`. A person's limit of live tokens is
the server's too; its refusal shows inside the form, above the submit button, with the typed values kept.

**The secret is shown once.** It goes through the shared `SecretRevealModal`, with a curl line on `GET /locales` (the
one call where any valid token answers 200 and an unknown one 401). The secret lives only in the view: the store strips
it before caching, and nothing writes it to the address, a log or storage. When the create page is gone before the
answer, the same person is told the token was made and to revoke it and make a new one.

**A whole token is cut to its public name.** The staff search takes that name (`pat_` and eight characters).
`toKeyName` (`src/infrastructure/utils/credential-name.ts`, shared with the audit trail) cuts a token pasted or
typed into the filter before it reaches the address or the request. A link that carries a whole one is cut
[by the router](../understand/security.md#keys-in-an-address) before the page opens, and the page cuts one that lost
its end: both ask by the name only.

**An owner's name in a row narrows the list to that account.** It is a button, not a link: it sets `owner`, drops the
token filter and searches, and the address follows. The `users` detail page opens the same view with `?owner=`.

**Revoking asks first.** Staff are told that what the token already set up, such as a webhook, keeps running, and
that the owner gets a mail; revoking one's own token asks the own list's question, since the server sends none. A viewer who may read the audit log also gets a link to the trail filtered on
that token (`audit-credential=pat_<publicPrefix>`), on the same conditions as the [`api-keys`](./api-keys.md) link.

**Copied from `api-keys`, not shared**: the curl line, the latest-expiry conversion and the reading of a refused
permission. Each module stays deletable on its own.

::: tip Deleting this module
Nothing outside `src/modules/personal-tokens/` imports it. `rm -rf` the folder and its line in `src/modules.ts`; the
`users` button and the audit link disappear with the route, and `SecretRevealModal` and `credential-name.ts` stay.
Keep the backend's mails in mind: they link to the own-tokens page.
:::

## Terms

The words this module uses, as it means them.

| Term               | What it means here                                                                           |
| ------------------ | -------------------------------------------------------------------------------------------- |
| **Personal token** | A secret a person's script uses to act as them, within a chosen subset of their permissions. |
| **Public name**    | `pat_` and eight characters: what the list shows and the staff search takes. Not a secret.   |
| **Revoke**         | Ending a token. There is no edit page.                                                       |
| **Owner**          | The account that made the token; "Account erased" when the server sends none.                |

## State

State, getters and actions are exactly what the setup function of each store returns:
`src/modules/personal-tokens/stores/own.ts` (the person's own tokens and the options) and `stores/all.ts` (the staff
list).

## Screens

Paths, route names, access and permission per screen: `src/modules/personal-tokens/routes.ts`; every module's together
are in the generated [sitemap](../understand/sitemap.md).

## Wiring

#### Endpoints called

Method, path pattern, response schema and owning module of every operation: `contracts/rest.generated/routes.ts` (rows
with `module: "personal-tokens"`). Auth is in the backend contract.

#### Navigation entries

Entries are declared in `src/modules/personal-tokens/module.ts`: the own list in the account menu, everyone's in the
administration menu.

## Files

The folder is `src/modules/personal-tokens/`; each file's own `@module` header says what it is.

## Working on it

```bash
# this module's vitest suites
npm run test:unit -- personal-tokens

# this module's cypress suites
npm run test:e2e -- --spec 'src/modules/personal-tokens/tests/e2e/*.cy.ts'

# after the backend changes an endpoint this module calls
npm run regenerate
```

## Related pages

- [`api-keys`](./api-keys.md) — the machine credentials of the deployment, the screens this module's are modelled on
- [`users`](./users.md) — its detail page opens one person's tokens
- [`observability`](./observability.md) — the audit trail a token is followed in
- [Sitemap & Access Control](../understand/sitemap.md) — the `meta.can` gate on the three routes
