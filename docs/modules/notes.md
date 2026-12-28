---
type: concept
audience: [developer]
group: generic
---

# notes

A signed-in user's own notes: list, write, publish, archive. Also the module to copy when a new domain starts.

::: tip At a glance
**Owns** — the note screens, the store over the generated client, and the publication rules that decide which lifecycle door a note shows.
**Depends on** — no sibling. The backend's `notes` module owns the rules; this one only asks the server what the caller may do (`Note.actions`).
**Breaks if you change** — the `NoteTarget` route name, which a notification bell, webhook delivery log or audit log would open through `eventTargets` and `auditTargets`.
:::

| Fact          | This module                                                                |
| ------------- | -------------------------------------------------------------------------- |
| **Subdomain** | none — it is the template a domain is copied from                          |
| **Tier**      | `core`                                                                     |
| **Stores**    | `notes`                                                                    |
| **Publishes** | the barrel: the store, the enums, the domain rules and `NoteStatusActions` |

## Its neighbourhood

None: it sits on no context-map edge. The map is drawn once, in [the whole map](./start.md#the-whole-map).

## The story

A note moves through draft, published and archived. The server owns the graph: each row carries an
`actions` object saying which of `publish`, `archive` and `unarchive` the caller may use now, and the
screens show exactly those buttons. A press made while a move runs is dropped, and the pressed button
shows it is busy while the others wait, so a double press moves the note once. The one public screen,
`NotePublished`, reads a published note without a session. A note's page also opens its translations, its public page (published notes only) and its history, each shown only when the build has that screen and the viewer may use it. At the public address, anyone who may read it signed in, its author or staff, gets the same Page not found for a draft or an archived note. A read whose id changed or whose page went before it answered fills nothing and opens no Error page. The list asks the server at every opening, page turn and Search, and again when the language changes.

## Terms

The words this module uses, as it means them.

| Term      | What it means here                                                                      |
| --------- | --------------------------------------------------------------------------------------- |
| **Note**  | A small note with an owner and a draft, published, archived life. Written to be copied. |
| **Cover** | The optional image a note carries, uploaded through its own route.                      |

## State

State, getters and actions are exactly what the setup function of the store returns: `src/modules/notes/store.ts`.

## Screens

| Screen          | Route                  | Who                            |
| --------------- | ---------------------- | ------------------------------ |
| `NotesList`     | `/notes`               | signed in                      |
| `NoteCreate`    | `/notes/create`        | signed in                      |
| `NoteTarget`    | `/notes/:id`           | signed in                      |
| `NoteEdit`      | `/notes/:id/edit`      | signed in, with a cover upload |
| `NotePublished` | `/notes/published/:id` | anyone                         |

The generated [sitemap](../understand/sitemap.md) lists them with their owners.

## Wiring

#### Endpoints called

Method, path pattern, response schema and owning module of every operation: `contracts/rest.generated/routes.ts` (rows with `module: "notes"`). Auth is in the backend contract.

#### Navigation entries

`NotesList`, in the admin section.

## The module template {#the-module-template}

`notes` is also the module to copy when you start a new domain: each file's header says what the pattern
is (`In any module:`) and what it does here (`Here:`). How to copy it:
[The module template](../understand/modules.md#the-module-template). Its backend twin is the `notes` module of the paired backend.

## Files

The folder is `src/modules/notes/`; each file's own `@module` header says what it is.
