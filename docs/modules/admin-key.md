---
type: concept
audience: [developer]
group: generic
---

# admin-key

One field that takes the shared admin key. The empty tier's only way to sign in.

::: tip At a glance
**Owns** — the key screen (route `Login`), the key kept in `sessionStorage` for the tab, and the `session` credential that sends it as the bearer.
**Depends on** — no sibling. The backend's `admin-key` module checks the key; this one only sends it.
**Breaks if you change** — the route name `Login`: the shell sends an unauthenticated visitor there.
:::

| Fact          | This module                                                                           |
| ------------- | ------------------------------------------------------------------------------------- |
| **Subdomain** | `generic`                                                                             |
| **Tier**      | `empty`                                                                               |
| **Storage**   | `sessionStorage` `app:admin-key`, declared in the module's own `browser-storage.yaml` |

## What it does

The visitor types the key once. It is kept for the tab (gone when the tab closes), sent as
`Authorization: Bearer <key>` on every request, and never put in a query string or a `VITE_` variable.
There is no account call: the app treats the visitor as the administrator, with every right shown,
and the server still decides every request. A key the server refuses (401) is forgotten and the
visitor is sent back to the key screen. There is no sign-out.

A fork that adds a real sign-in module removes this one: the shell accepts one `session` credential.

## Read next

- [notes](./notes.md) — the one domain the empty tier carries.
