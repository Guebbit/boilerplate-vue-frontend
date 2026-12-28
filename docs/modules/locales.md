---
type: concept
audience: [developer]
group: generic
---

# locales

::: tip At a glance
**Owns** — the translation admin: which languages exist, and what has been edited into them.
**Depends on** — nothing. It talks only to `/locales/*`.
**Breaks if you change** — nothing outside this folder through an import; the one outside reader is
`infrastructure/locale-overrides.ts`, which gets the override reads from this module's manifest
(`localeOverrides`). `products`' `ProductEdit`
checks `router.hasRoute('EntityTranslations')` before offering a link to it, guarded rather than
assumed, so removing the route degrades that one link instead of breaking the build.
:::

| Fact          | This module                                                         |
| ------------- | ------------------------------------------------------------------- |
| **Subdomain** | `generic` — A solved problem. Modelling effort here would be waste. |

::: info Almost stands alone
No module imports this one and it imports none. `products`' `ProductEdit` and `notes`' `NoteTarget` still name
the `EntityTranslations` route to guard a link, so deleting the folder and its line in `src/modules.ts`
costs those guarded links, checked rather than assumed.
:::

## Its neighbourhood

`locales` sits on no import edge of the context map — nothing imports it and it imports nothing;
`products` reaches it only by route name, guarded through `router.hasRoute`.

## The story

This module is the **author** half of a two-half feature, and reading it without that split is how
you misunderstand it.

The **consumer** half lives in `infrastructure/locale-overrides.ts`: every visitor's locale switch
reads it, on every page, whether or not anyone can edit a translation. It makes no API call of its
own; this module hands it the two reads (`localeOverrides` on its manifest), and without them the app
renders from its bundled languages and asks nothing. This module is also the screens an editor edits
the dictionary _through_.

::: tip What deleting this module costs, precisely
The four admin screens, and the two reads of the overrides (`GET /locales` and
`GET /locales/{tag}/messages`), which this module registers for `infrastructure`. **Every language
already bundled keeps rendering**, because rendering never depended on this folder: with no module
registering the reads, the consumer half asks nothing and the bundled files stand alone. That is the
layering doing its job.
:::

`dictionaries.ts` is this module's one-off: the merge that layers server rows over what the app
bundles, key by key. An unedited key keeps its bundled text, and a language the client does not ship
at all falls back per key for whatever nobody has translated yet.

```mermaid
flowchart TD
    B["Bundled JSON<br/>src/locales + each module's locales/"] --> M{"Deep merge,<br/>key by key"}
    A["GET /locales<br/>manifest: which languages, and what may be asked of each"] --> O
    O["GET /locales/{tag}/messages<br/>the rows an editor edited"] --> M
    M --> R["Rendered dictionary"]

    U["An unedited key"] -.->|"no server row"| K["keeps its bundled text"]
    N["A language the client does not bundle"] -.->|"per key"| F["falls back for whatever is untranslated"]
```

Every step resolves rather than rejects. The app is fully usable when the manifest and the override
read both answer nothing — that is the offline floor the bundled files exist to be, and it is why a
locale switch can never be blocked by an API that is slow, old or absent.

The trap worth carrying over from the server: a language existing in the database does **not** mean
the API can answer in it. `GET /locales` reports scopes per language rather than a bare list of tags,
so _may I request this language_ and _may I download a dictionary for it_ stay two questions.

**A stale save says so.** A language's record and a translation set
are versioned writes: when someone saved first, the server answers `412`, the screen shows a warning
(not an error) and offers "reload latest" instead of resending (`useStaleRecord`, see
[Request Flow](../understand/request-flow-strategies.md#conditional-writes)). A dictionary word is
versioned too, and handled on its cell, not by `useStaleRecord`: see "A word two people edit" below.

A `412` can also follow one's own save, stored while its answer was lost. The language dialog and
the translations screen read the record again to tell the two apart:

| What the read shows          | The screen says                                               |
| ---------------------------- | ------------------------------------------------------------- |
| what was sent                | saved                                                         |
| nothing moved (translations) | "this changed since you opened it": try again                 |
| someone else's words         | "someone else changed this"; Save locks until "reload latest" |

The dialog also locks Save when the language was renamed between the row and the opening.

**A word two people edit.** Each word has its own version, the `etag` of its row. A cell takes it when
typing begins and sends it with every save as `If-Match`; the API refuses an older one with `412`.

```mermaid
sequenceDiagram
    participant C as Cell
    participant A as API
    C->>A: PUT the word, If-Match: the tag taken when typing began
    A-->>C: 412, the word moved
    C->>A: GET the word
    A-->>C: text and tag as stored now
    alt the stored text is the typed one
        Note over C: saved
    else nothing moved
        Note over C: "could not be saved"
    else someone else's words
        Note over C: their text shown, the typed text kept
        C->>A: Enter or typing: PUT with the new tag
    end
```

The same second read follows a create refused because the key exists, and a save nobody answered.

| What the read shows    | On the board                                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| the typed text         | saved                                                                                                                           |
| nothing moved          | "could not be saved"                                                                                                            |
| one's own lost save    | the typed text is saved over it, with no message                                                                                |
| someone else's text    | theirs, under the cell; leaving the cell saves nothing, Enter or typing does                                                    |
| cell emptied meanwhile | "could not be saved", the old text shown; the next save is refused and shows theirs (a new word: theirs, once the cell is left) |

On the entries page the outcomes are the same, with the sentence above the table, naming the key,
except the last: there an emptied field is a text like any other. A page that was left gets the
existing toast.

**Every word says its language.** A dictionary value on these pages carries `lang` (WCAG 3.1.2),
the page's own language too: a field (with `dir`), the colleague's word quoted in either warning, a
record's original text and a language's own name. A field's name stands in an element of its own,
outside the mark, because `lang` also covers an `aria-label`. No automatic test hears which voice a
screen reader picks: that is checked by hand (`scripts/audit/accessibility-manual/SKILL.md`).

**An import warns instead of fencing.** A whole-dictionary tag cannot say which key a colleague
changed, so the entries import (merge or replace) sends no `If-Match`. The dialog asks one
confirmation first: a replace deletes every key not in the file, a merge overwrites current values,
and either one loses a colleague's recent edits. The API still accepts an optional `If-Match` from
other clients.

**An import takes text only.** An empty text, or a value that is no text (a `null`, a number), is
left out, and the preview counts them ("3 left out: no text"). A replace deletes the keys left out
like any key the file lacks, and both the preview and the question say so. A value typed on the page
may still be empty.

**An export is one file per app** (`<tag>.<app>.json`), because an import writes one app and the same
key in two apps is two unrelated strings. A language with no rows saves one `<tag>.json` holding `{}`.

**A blank translation removes the text.** On the translations screen of a record, a blank field is
sent as `null`. A tab opened on this visit and left all blank is not sent at all, so looking at a
second language never blocks the save of the first.

**A new search of the entries that fails shows no rows of the last one**, and says the load
failed. A failed refresh of the same search keeps its rows.

**Words typed while a translation save travels stay, unsaved.** After the save, a field still equal to what was sent
shows the server's text; any other field, and a tab opened or closed meanwhile, stays as the person left it. The open
tab stays open.

**One save per cell at a time.** On the dictionary board and on the entries page a cell never has two
writes in flight (`useCellSaves`). A save asked while one travels waits, then runs with whatever the
cell holds by then, so Enter followed by the blur is one request, and text typed while a save travels
is kept and written next, never forgotten. A write's answer goes into the board before its draft goes
(`putEntry`, `dropEntry`), and a column read that left before the write is ignored when it lands. A
failed save drops the waiting one: the message stays on the cell and the text is kept. A save that
waited runs as the person who asked for it, and not at all if the person changed meanwhile. A save
carries the version the cell had when typing began, and a save that waited carries the one its
predecessor answered.

**Leaving the board with text typed.** Both screens use the leave guard (`useLeaveGuard`) with a
`commit` step. A link or Back first blurs the cell being typed in, which saves it, then asks only
about text nothing is saving: a save that failed, or a retry of one. So a first save never costs the
text it would ask about, and the question's own dialog cannot blur-and-save behind it. A tab close
asks about all of it, saving or not, because the browser cancels a request in flight.

Residuals, stated:

- A first save that fails after the page was left is said in one toast naming the cell
  (`error-save-named`); the text is gone. Newer text waiting behind that save goes with it, under
  the same toast.
- Text waiting when another person signs in is dropped, with no toast: nothing is said to them.
- A removal is never checked: clearing a cell or deleting a row removes the word, whoever wrote it.
- A word a colleague removed while it was being typed over answers `404`, and the cell says it could
  not be saved.
- Not asked: a key typed in "add key", an added row with no cell filled, an app switch, and another
  language reached by URL on the same screen (a route update).

## The three form dialogs

`EntryFormDialog.vue`, `EntriesImportDialog.vue` and `LanguageFormDialog.vue` are the worked example of a
blocking error hosted in a child: each exposes a named `error` slot right above its own button row,
and the parent fills it with its own `InlineErrorAlert`. `LanguageFormDialog.vue` is shared by
`LocalesList.vue` and `LocalesDictionary.vue`, so each caller fills the slot with its own state and the
dialog stays ignorant of both. The rule itself is in [Request flow](../understand/request-flow-strategies.md).

While its own save travels, a dialog cannot be closed: Escape and a click beside it do nothing and
Cancel is disabled, so a late answer never lands on the next dialog. The parent owns one flag per
save and passes it as `saving`. A read does not lock the dialog; while the edit dialog reads its
language (`reading`), only Save waits.

## Terms

The words this module uses, as it means them.

| Term         | What it means here                                                                                                                                                         |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Language** | A tag registered in the dynamic tier. Its existence means entries can be translated into it — never that the API can answer in it, which needs a deployed file.            |
| **Entry**    | One translated string, identified by (language, scope, key). Flat and dotted; the nested tree is built by the server.                                                      |
| **Scope**    | Which of the two dictionaries a row overrides. `app` is this frontend’s words, `api` is the backend’s. Separate keyspaces — the same key in both is two unrelated strings. |
| **Revision** | A language’s version counter, bumped by every write. What a client caches against.                                                                                         |

## State

State, getters and actions are exactly what the setup function of each store returns: `src/modules/locales/store.ts`.

## Screens

Paths, route names, access and permission per screen: `src/modules/locales/routes.ts`; every module's together are in the generated [sitemap](../understand/sitemap.md).

`EntityTranslations` is the generic translation door: any domain with translatable content links to
it by route name (`NoteTarget.vue`'s own "Translations" button does, guarded by
`router.hasRoute('EntityTranslations')` first — a build with this module disabled carries no such
route to resolve). Gated on `translations.read` rather than that other domain's own permission, on
purpose — see the route table's own comment in `routes.ts`.

It shows one tab per language but the default one: the entity's own text IS the default language, so the
screen offers no tab for it. That text appears read-only above each field, and a tab whose row was
written from an older text carries an "outdated" warning (`source` and `outdated` on the read).

## Wiring

#### Endpoints called

Method, path pattern, response schema and owning module of every operation: `contracts/rest.generated/routes.ts` (rows with `module: "locales"`). Auth is in the backend contract.

#### Navigation entries

Entries are declared in `src/modules/locales/module.ts`.

## Files

The folder is `src/modules/locales/`; each file's own `@module` header says what it is.

## Working on it

```bash
# this module's vitest suites
npm run test:unit -- locales

# this module's cypress suites
npm run test:e2e -- --spec 'src/modules/locales/tests/e2e/*.cy.ts'

# after the backend changes an endpoint this module calls
npm run regenerate
```

## Deeper in

- [Runtime overrides](./locales-overrides.md)

## Related pages

- [Runtime overrides](./locales-overrides.md) — the two tiers and how they merge
- [Internationalisation](../understand/i18n.md) — the mechanism both halves run on
- [Modules overview](./start.md) — the whole context map
- [Sitemap & Access Control](../understand/sitemap.md) — the `auth` gate and per-route permission on all four screens
