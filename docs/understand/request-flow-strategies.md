---
type: concept
audience: [developer]
---

# Request flow: cross-cutting strategies

Part of [Request Flow](./request-flow.md): the strategies that apply to every call.

## Cross-cutting strategies

### Array query parameters

The shared axios instance repeats an array parameter (`?id=a&id=b`, `paramsSerializer.indexes: null`
in `client.ts`), which is what the contract declares (`style: form, explode: true`) and all the
backend reads. axios' own default is `?id[]=a&id[]=b`, refused as an unknown field `id[]` (a `422`).
`tests/unit/infrastructure/http/array-parameters.spec.ts` builds a real generated call and reads the URL.

### Auth-first routing

Route guards run on every navigation. A guard that refuses a guest redirects to Login with `?continue=` preserved so the user lands back after login; in a build with no `Login` route it redirects to Home instead. A `401` on an API call is not a redirect: the interceptor hands it to the session credential's `onUnauthorized` (the sign-in module's own handler: it may refresh and replay, end the session, or reject). With no module declaring a credential there is nothing to do and the `401` is simply the answer.

### Interceptors own error shape

All HTTP errors flow through the interceptors `src/infrastructure/http/install.ts` registers. Every failed request produces an `AxiosResponseErrorData`: the server's problem details (`application/problem+json`), or one the client builds with the same members when nothing answered with one — a transport failure included, as `status: 0`. The text a person reads is `errors[0].message`, then `detail`; `title` is the English status phrase and is never shown. Views and stores never parse raw axios errors; the call site decides whether the visitor sees a toast or an in-place alert, and reports a real failure to Faro (see below).

### Analytics is not this repo's call to make

There is no general `track()` here. Pageviews are Umami's own script, automatic; everything with a
request behind it is reported by the backend handler that decided it happened, not by a client-side
call this repo would have to remember to make. The one exception is a search, sent after consent
through `trackBrowsing` ([`umami.md`](../operate/umami.md#browser-events)). This repo's own part is consent: `analytics-consent.ts`
persists the visitor's choice, and `http/interceptors.ts`'s `onRequest` forwards it as
`Analytics-Consent` on every request that qualifies.

### Conditional writes

The API versions the records its contract marks `x-versioned`, with an `ETag` on the read and an
optional `If-Match` on the write; a stale one is a `412`. The backend sets the rules (an `ETag` on the read, `If-Match` on the write, `412` when stale);
this repo's part is that no edit form has to remember any of it.

```mermaid
sequenceDiagram
    participant F as Edit form
    participant I as etag.ts (interceptors)
    participant A as API
    F->>A: GET /notes/1
    A-->>I: 200 + ETag "100"
    Note over I: remembers "100" for /notes/1
    F->>A: PATCH /notes/1
    Note over I: adds If-Match: "100"
    A-->>F: 200 + ETag "200"
    Note over I: replaces it with "200"
    F->>A: PATCH /notes/1 (someone else saved meanwhile)
    A-->>F: 412 PRECONDITION_FAILED
    Note over F: warns, offers "reload latest"
```

- **`src/infrastructure/http/etag.ts` is the whole transport half.** A success interceptor keeps the
  tag a GET or PATCH answered with, or a POST answered with an `ETag` and a `Content-Location` that names a record it holds (a PUT answers none, so its held tag is dropped); a request interceptor sends it as `If-Match` on the next
  PUT or PATCH of that path. A DELETE sends none: it is optional (RFC 9110 §13.1.1), staff delete on
  purpose, and the server would still answer 412 to one that was sent. A resource never read here is written unconditionally — the API's own default.
  A tag is the person's who read it: an answer that arrives after another person took the tab is not kept, and every held tag goes when the person changes ([When the person changes](./security.md#when-the-person-changes)).
- **A write forgets the tag it did not answer.** A write that changes a row and answers no tag drops
  everything held under that path rather than sent stale. An action whose answer carries the row's new
  tag and a `Content-Location` is the exception: that tag is kept. A sign-out drops all of them.
- **A write that moves a held record reads it again.** The transport drops the tag and says nothing
  about the new one, so the store reads the record back (a plain `GET` hands the new tag over);
  without it the next save would go out unchecked. A note's publish or archive re-reads it. A write that does not change the record still drops the tag and is not re-read: the next save goes out unconditional, which is accepted because the page reads on mount. An edit page reads its record when it opens (`staleTime: 0` on its watch), because a list row and a create's answer leave no tag.
- **A form handles the refusal with `useStaleRecord`** (`src/infrastructure/utils/use-stale-record.ts`):
  a `412` becomes a _warning_ through the form's own `useBlockingError` — nothing is wrong with the
  request, the record moved — plus a "reload latest" button that re-reads the record, re-hydrates the
  form and, by that read, refreshes the tag. The stale edit is never resent on its own. When the
  form's `conflict` is false, so no field is known to hold somebody else's words, the warning only
  asks to try again.
- **Where it is wired:** every edit form of a versioned resource (`grep useStaleRecord src`), the
  cover panel included. Anything
  built on the generated client gets the header for free; only a form that wants to _answer_ a 412
  needs the composable. The dictionary cells are the one place that pass their own `If-Match`, the
  `etag` field of a list row, because a cell is edited from the list and never reads the item first
  ([Locales](../modules/locales.md)).

### Forms and late answers

A write can outlive the screen that asked for it, and a failed write makes the store read the record
again, new `ETag` included. Four rules keep that from losing words:

1. **A form is not refilled while it saves or holds unsaved words** (`holdWhileSubmitting`). When the
   record moved to a value the form neither shows nor sent, the page warns and locks Save until
   "Reload latest" (`useStaleRecord`'s third argument): the next save would otherwise overwrite it in
   silence. A save the server took is the form's new start.
    - **A value this form sent is its own**, answer or none: the save may have been stored. It counts
      only while the person still has that field changed. A press the server refused is dropped
      (`refused()`).
    - **A record that holds all the form shows** counts as saved, and `onLanded` tells the person. A
      second try of one's own press, refused because the first was stored, ends the same way.
2. **A failure whose page is gone is a toast** (`useBlockingError(failedText)`, whose text names what
   failed), shown only while the same person is signed in.
3. **A create form locks its fields while it travels** (`FormCard`'s `lockFields`): the page that
   follows would drop words typed meanwhile. An edit form stays open, by rule 1.
4. **A late answer does not move the person** (`usePageGone`): check it before a redirect.

A write nobody answered (no response, or a proxy's `502` / `504`) may have been done. The
interceptors say so and read what is on screen again, which rule 1 makes safe for an open form.
A search sent as `POST` is a read, and so is the password check: neither gets that sentence or the
re-read.

A `409` "already so", or a `404` on a delete, may hide a write that was done: by a first press whose
answer was lost, or by another tab. The store reads the record again before it believes the refusal
(`src/infrastructure/utils/already-done.ts`).

**A fork's own edit pages** need rule 1 before they are safe with that re-read:

- pass the whole form composable to `holdWhileSubmitting`, and call its `saved(sent)` once the server
  took the save;
- call its `refused()` in the save's `catch` when the server answered that nothing was stored (not
  for a 412, 502 or 504);
- give its `conflict` to `useStaleRecord`, and disable Save with it;
- take the record from your own watcher's `data`, not the store's selected record: a read that fails
  drops the selection, and with it what the form is compared to;
- leave the toolkit's `activateAutoHydrate` off: it would refill the form on its own.

A page that already toasts a failure itself must not also report it through `useBlockingError`, or
the person reads it twice.

### Windows that send {#windows-that-send}

A window that sends something waits for the answer: Cancel and Escape too, and Enter sends nothing
a second time. Cancelling a sent request undoes nothing on the server. It only leaves the person
with no window: a result nobody shows, or a later "Confirm it's you" for something they believe
they cancelled. This holds for every request the window makes, the one it opens with and a "Send
again" included. A fork's own windows follow the same rule; no check does it for them.

A window that closes at the press and only then sends is outside the rule: there is nothing left to
cancel.

### Downloads are named by the server

A download is a file the server names (`Content-Disposition`, RFC 6266). The browser can
read that header only because the API lists it in its CORS `exposedHeaders`.

```mermaid
sequenceDiagram
    participant V as View
    participant D as download.ts (interceptor)
    participant A as API
    V->>A: GET a file route
    A-->>D: 200 blob + Content-Disposition: inline#59; filename="data-export.json"
    Note over D: parses the header (content-disposition package),<br/>wraps the blob in a File of that name
    D-->>V: File
    Note over V: saveDownload(file) saves file.name
```

- **`src/infrastructure/http/download.ts`** is the whole of it: a success interceptor beside the
  `ETag` one, and `saveDownload`, which narrows with `instanceof File` and refuses a plain `Blob`
  rather than save it under a name the page invented.
- **The header is parsed by the `content-disposition` package**, not by hand: `filename*` (RFC 8187)
  and quoting are the parts people get wrong.

### Blocked vs ambient failures

A caught error reaches the visitor one of two ways, chosen by what failed, not by the status code:

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 50, 'rankSpacing': 70}}}%%
flowchart TB
    Catch(["error caught\nin a .catch()"])
    Q{"Did this stop a workflow\nthe visitor is doing\nright now? (save, delete,\nrefund, lookup)"}
    Blocking["useBlockingError()\n-> InlineErrorAlert,\nnext to what it blocked"]
    Ambient["notifyErrorMessages()\n-> toast"]
    Faro[("Grafana Faro\ncaptureException")]

    Catch --> Q
    Q -->|yes| Blocking
    Q -->|no — a list's own\nsearch/refresh, a\nbackground poll,\na badge or count fetch| Ambient
    Blocking -->|"report(), a real failure"| Faro
    Ambient --> Faro

    classDef q fill:#fef3c7,stroke:#d97706,color:#111827;
    classDef out fill:#fee2e2,stroke:#dc2626,color:#111827;
    classDef faro fill:#ede9fe,stroke:#7c3aed,color:#111827;
    class Q q;
    class Blocking,Ambient out;
    class Faro faro;
```

Both pairings report a real failure to Faro alike — `useBlockingError().report()`
(`src/infrastructure/utils/use-blocking-error.ts`) mirrors `notifyErrorMessages`'s observability
half exactly. The question is never "is this worth reporting", it is "where does the visitor need
to see it":

- **Blocking, one control** — a form submit, a save, a payment, a refund, or a lookup with one
  dedicated button/field (`notes`' `NoteCreate.vue` is the worked example). The error
  renders through `InlineErrorAlert` (`src/ui/molecules/InlineErrorAlert.vue`) right next to that
  control, because a toast can fade before the visitor looks back at what they were doing.
  `useBlockingError` holds the message; call `report(error)` for a real failure (reaches Faro) or
  `warn(text)` for an expected absence like a lookup that matched nothing (does not — there is
  nothing there for an error monitor to see).
- **Blocking, one shared control** — a list's row actions (delete, hard-delete, resend) behind a
  confirm dialog (`notes`' `NotesList.vue` is the worked example). Each row's own button has
  nowhere to host an alert, and the dialog that confirmed the action has already closed by the
  time the request answers, so every write action on that page shares ONE `useBlockingError()`,
  rendered as one `InlineErrorAlert` above the table — the same slot an admin tab already
  used for its own load error, repurposed here for a write.
- **Blocking, hosted in a child** — the failure and the `useBlockingError()` instance still belong
  to the parent (it owns the store call), but the control the visitor is looking at is a dialog
  component the parent doesn't render the markup of. A form dialog hosted by a page is the worked
  example: each exposes a named `error` slot right above its own button row, and the parent fills
  it with its own `InlineErrorAlert` — the same instantiation any other shape uses, just placed
  inside a `<template #error>` rather than directly in the parent's template. The dialog never
  imports `InlineErrorAlert` or learns that an error exists; it only leaves the slot, the same way
  `FormCard.vue` leaves slots for whatever the parent's fields are (default) and for its blocking error (`#after-submit`). This is what a
  dialog reused by more than one parent (a form dialog, shared by a list and
  a dictionary view) needs — each caller fills the slot with its own state, and the dialog
  stays ignorant of both.
- **Ambient** — a list's own search/refresh, a background poll, and a badge or count fetch. None
  of these stopped something the visitor just asked for in this view; the view keeps working
  either way, so `notifyErrorMessages`'s toast is where the failure belongs. The one exception: a
  list's own load (a search or a fetch) that fails with no rows left to show. "No results" would be
  a lie there, so the list says so: an error state with a Retry where it has room for one, or, for a list that is only a table, its empty text
  (`generic.load-failed`).

- **The record itself is not there** — a detail page (`NoteTarget.vue`, a target view)
  whose id the API answers 404 or 403. There is no view left to keep working, so
  `useMissingRecord()` (`src/infrastructure/utils/use-missing-record.ts`) replaces the route with
  the shell's Error page, carrying the status; any other failure still toasts. The API answers 404
  for a record the caller may not see, so the visitor learns no more than "not found".

The status code decides nothing about the pairing above: a 404 lookup miss and a 500 on the same save both block the
same workflow, so both are inline (just `warn` vs `report`); a 500 on a background poll still only
toasts.

### A call nobody awaits

`void p` throws the value of `p` away and nothing else. If `p` rejects, no one is listening: the
browser fires `unhandledrejection`, the app has no listener, and the visitor sees nothing, with the
page left on placeholders or a stale list. Vue also forwards a promise _returned_ from a hook or
watcher to `app.config.errorHandler` (`src/app/vue-error-handler.ts`), and `void` throws that net
away too.

`@typescript-eslint/no-floating-promises` therefore runs with `ignoreVoid: false`: `void p` is
checked like `p`.

```mermaid
flowchart TD
    A[A promise you will not await] --> B{Own .catch or .then with onRejected?}
    B -- yes --> OK1[Handled]
    B -- no --> C{Callee cannot fail unseen? Its JSDoc says Never rejects}
    C -- yes --> OK2["void + eslint-disable-next-line ... -- why"]
    C -- no --> E{A record load?}
    E -- yes --> F[".catch(useMissingRecord()) or watchX onError"]
    E -- no --> G[".catch(useAmbientError()): a toast"]
```

- **A record page** hands `useMissingRecord()` to `watchX(..., { onError })`, or to `.catch(...)`
  where there is no `watch*` (`NotePublished.vue`'s `fetchPublished`). `NoteEdit.vue` has `watchNote`:
  it shows the cached record and reads it again at every opening.
- **Any other background read** ends in `.catch(onAmbientError)`, with
  `const onAmbientError = useAmbientError()` (`src/infrastructure/utils/use-ambient-error.ts`).
  A read shared by many components (a fork's `ensureWishlist`, `ensureStockAlerts`) toasts once inside the
  store and never rejects, so a grid of hearts does not toast once per heart.
- **A callee that cannot reject** (a router navigation, `nextTick`, a `load` that toasts its own
  failure) keeps its `void` and opts out on the line, with the reason:
  `// eslint-disable-next-line @typescript-eslint/no-floating-promises -- a fork's loadShop never rejects`.
  The callee's JSDoc says "Never rejects." so the reason can be checked.
- **A script's** top-level promise ends in `.catch(failScript)` (`scripts/fail-script.ts`).

## Read next

- [Request Flow](./request-flow.md)
