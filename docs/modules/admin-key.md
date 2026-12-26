---
type: concept
audience: [developer]
group: generic
---

# admin-key

One field that takes the shared admin key. The empty tier's only way to sign in.

::: tip At a glance
**Owns** — In dev and e2e builds only: the key screen (route `Login`), the `Logout` route, the key kept in `sessionStorage` for the tab, and the `session` credential that sends it as the bearer.
**Depends on** — no sibling. The backend's `admin-key` module checks the key; this one only asks it (`GET /admin-key`) and sends it.
**Breaks if you change** — the route name `Login`: the shell sends an unauthenticated visitor there.
:::

| Fact          | This module                                                                           |
| ------------- | ------------------------------------------------------------------------------------- |
| **Subdomain** | `generic`                                                                             |
| **Tier**      | `empty`                                                                               |
| **Storage**   | `sessionStorage` `app:admin-key`, declared in the module's own `browser-storage.yaml` |

## What it does

A production build has none of this: no `Login` route, no key storage, no storage row on the privacy
page, so the website shows no sign-in. The backend key stays for scripts (see the backend's admin-key
page). The key screen exists in `npm run dev` and in `build:e2e` (`VITE_E2E=true`).

The visitor types the key once. The key is trimmed, then checked with the server (`GET /admin-key`,
the typed key as the bearer). Only a 204 keeps it: it is stored for the tab (gone when the tab
closes), sent as `Authorization: Bearer <key>` on every request, and never put in a query string or
a `VITE_` variable. There is no account call: the app treats the visitor as the administrator, with
every right shown, and the server still decides every request.

- **Refused (401):** the field keeps what was typed and takes the focus, and a message under the form
  says the key is not right. Nothing is stored.
- **Any other failure** (network, 5xx, another 4xx): the generic blocking error, and nothing is stored.
- **Accepted:** the visitor goes to the page they were headed for. That is the `?continue=` the shell
  attached, when it is a path on this site (`isSameOriginPath`); anything else, or no `continue`, goes Home.
- **Later 401:** a key the server stops accepting (changed while a tab is open) is forgotten and the
  visitor is sent back to the key screen. `Logout` (the account menu) forgets the key in this tab and
  returns to the key screen; the key stays valid on the server until it is rotated. Either way the
  key screen is a [fresh page](../understand/security.md#end-of-a-session).

With the key held, no tracker starts (one already running from a guest's yes runs until a page load)
and the banner's answer is not kept: the key has no account to hold it.

A fork that adds a real sign-in module removes this one: the shell accepts one `session` credential.

## Read next

- [notes](./notes.md) — the one domain the empty tier carries.
