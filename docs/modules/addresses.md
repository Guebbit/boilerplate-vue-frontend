---
type: concept
audience: [developer]
---

# addresses

::: tip At a glance
**Owns** — the visitor's address book: the profile panel that edits it, the dialog both screens share, and the picker the checkout mounts.
**Depends on** — nothing. It rides the profile page through a slot instead of importing it.
**Breaks if you change** — the `profile-sections` contribution in `module.ts` (without it the panel never shows) and `AddressPicker`'s props, which `cart` mounts twice.
:::

| Fact          | This module                                                                    |
| ------------- | ------------------------------------------------------------------------------ |
| **Subdomain** | `supporting` — Specific to this business but not a differentiator. Kept plain. |
| **Stores**    | `addresses`                                                                    |
| **Publishes** | `AddressPicker` · `AddressFormDialog` · `ProfileAddresses`                     |

## Its neighbourhood

The context map is drawn once, in [the whole map](./start.md#the-whole-map).

- `cart` → **published-language** — Mounts `AddressPicker`, twice (shipping and billing); the checkout never reads the address store.

## The story

An address book is a shop thing: it exists to be picked at checkout. So it is its own module, tagged
`tier:shop`, and a build without the shop has no address section on the profile page and no
address routes to call. The backend draws the same line (`addresses` is a `shop` module there too).

[`account`](./account.md) owns the profile page and a `profile-sections` slot in it. This module
contributes `ProfileAddresses` to that slot from its manifest, so the dependency runs
`addresses` → `account`'s page and `account` never learns the address book exists. The slot is
declared in `src/kernel/slots.ts`.

Every write re-fetches the whole book instead of patching one entry, because the invariant worth
rendering, exactly one default, belongs to the list: a write that moves it changes a row other than
the one the API answered with.

## State

State, getters and actions are exactly what the setup function of the store returns: `src/modules/addresses/stores/addresses.ts`.

## Screens

None of its own: the panel rides the profile page, and the picker rides the checkout. Both are listed with their owners in the generated [sitemap](../understand/sitemap.md).

## Wiring

#### Endpoints called

Method, path pattern, response schema and owning module of every operation: `contracts/rest.generated/routes.ts` (rows with `module: "addresses"`). Auth is in the backend contract.

#### Navigation entries

None.

## Files

The folder is `src/modules/addresses/`; each file's own `@module` header says what it is.
