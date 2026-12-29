---
type: concept
audience: [developer]
---

# Cookies and storage

Everything the app leaves in a visitor's browser is listed once, in
`src/infrastructure/browser-storage.ts`. The list is data: the backend's cookies come from the
synced `contracts/cookies.yaml`, the shell's own items from `shared/rules/browser-storage.yaml` and
each module's from its own `browser-storage.yaml` ([Shared rules](./shared-rules.md)). The privacy page (`#cookies`)
renders that list as a table, and the code that sets each item takes its name from the same list,
so the page cannot drift from what the browser holds.

## How it fits together

```mermaid
flowchart LR
    Data["cookies.yaml (backend, synced)\n+ browser-storage.yaml"] --> List["browser-storage.ts\nBROWSER_STORAGE_NAME + ITEMS"]
    List --> Code["code that sets or reads\nan item imports its name"]
    List --> Table["a fork's site module: BrowserStorageTable\n#cookies on the privacy page"]
    Locales["src/locales/*.json\nbrowser-storage.rows.id.purpose / .lifetime"] --> Table
    Config["Umami / Faro configured?"] --> Table
    Module["a module: its StorageRows"] -->|"privacy-storage slot"| Table
```

## One row

| Field       | Meaning                                                                                      |
| ----------- | -------------------------------------------------------------------------------------------- |
| `id`        | Stable id: the key into `BROWSER_STORAGE_NAME` and into the translation rows                 |
| `kind`      | `cookie`, `localStorage` or `sessionStorage`                                                 |
| `setter`    | `backend` (sent as `Set-Cookie`), `frontend` (this app's code) or `library` (code it loads)  |
| `party`     | `first` for everything here; a vendor widget on the page is named under the table instead    |
| `necessity` | `necessary` (exempt, ePrivacy Art. 5(3)) or `consent` (exists only after the visitor agreed) |
| `when`      | `analytics` or `faro`: the row is shown only when the deployment configured that             |

The purpose and lifetime cells are **translation keys**, `browser-storage.rows.<id>.purpose` and
`.lifetime`, in English and Italian. Admins override them at runtime like any other text. A row
without both keys in both languages fails `tests/unit/infrastructure/browser-storage.spec.ts`.

## Who lists which row

The table is the shell's, and it lists only what the shell itself
sets: the theme, the consent choice, the tour record, the stale-deploy reload guard, how far each
page was scrolled, the message carried over the end of a session and the two tracker switches. Every other row belongs to the module whose code sets it and arrives as a `<tbody>` through
the `privacy-storage` slot, drawn with the shared `ui/molecules/BrowserStorageRow.vue`:

| Module    | Rows                                                                                               |
| --------- | -------------------------------------------------------------------------------------------------- |
| `account` | `session`, `isAuth`, `rememberMe`, `device` and the seven `oauth*` keys (`AccountStorageRows.vue`) |
| `antibot` | the Cloudflare note, only for Turnstile (`TurnstileStorageNote.vue`)                               |

A build without a module lists none of its rows, because its code is not there to set them. The
order is by group (sign-in, choices, cart, consent); inside a group the backend's cookies, the shell's rows,
then each module's by name. A module's component lists the rows whose `owner` is that module, so no list of
ids is kept by hand. The browser-storage-owners spec
mounts the table with every enabled module and fails on a key nobody lists or one listed twice.

## What is in it

The inventory is data, not prose:

- This app's own cookies and storage keys: `shared/rules/browser-storage.yaml` for the shell, and
  `src/modules/<module>/browser-storage.yaml` for what a module sets (the privacy page's table is built from them).
- The backend's cookies: `contracts/cookies.yaml`, copied from the backend, which generates a table of them in its own docs.

## Rules that follow from the list

- **The tour record is a storage key**, not a cookie: nothing on the server needs it, and it should
  not travel with every request.
- **A new cookie or key means a new row.** A frontend one goes in the `browser-storage.yaml` of the module that sets it (the shell's in
  `shared/rules/browser-storage.yaml`), with its `group` and its two translated cells; a backend one arrives
  through the sync as a `sign-in` row. The VI6 journey finds a forgotten frontend item a visitor
  meets, the review the rest.
- **Cloudflare** is named under the table (by an anti-bot module) when the human check is Turnstile, because it is the one
  third party a visitor meets that the list cannot hold: its script runs on the site's page.

## The legal points

The legal points here, and wherever a page or file links here, are engineering notes: a legal expert
must confirm them before going live. See the paired backend's data-protection page for the legal reading of each row.
