---
type: concept
audience: [developer]
---

# Security

This page describes security from the **frontend perspective**: how the SPA stores and sends its session credential, and how route guards enforce access control.

The backend checks the credential and decides every rule; none of that is visible here, and this page covers only what the SPA sees.

## Sign-in: the session credential

The sign-in module owns the way in and hands the shell one credential (`src/infrastructure/session.ts`). In `jwt` mode the shell attaches it to every request as `Authorization: Bearer <credential>`; in `cookie` mode there is nothing to attach, and the browser sends the `HttpOnly` session cookie itself. The shell never puts a credential in a query string or a `VITE_` variable.

What a `401` means is the sign-in module's choice, through the credential's `onUnauthorized`: refresh and replay the request, end the session, or reject. Where the credential is kept, how a visitor obtains it and what a refusal does are on the sign-in module's own page.

## When the person changes {#when-the-person-changes}

Pinia stores, the query cache and a page's own components live as long as the tab does. When one
person leaves and another takes the same tab (a logout and a login with no reload, or another
tab's login), nothing of the first may be on screen or in a request for the second: not a list
the toolkit cached for an hour, not a one-time value a form held, not an `ETag` the next write would
send.

```mermaid
flowchart TD
    A[the viewer id changes, and there was a previous one] --> B[sync: drop every held ETag]
    B --> C{query has a watcher?}
    C -- yes --> D[empty it in place]
    C -- no, a write or throwaway read still running --> E[leave it running, drop its entry once it settles]
    C -- no, idle --> F[remove it]
    D --> G[post flush: may the new visitor be on this page?]
    E --> G
    F --> G
    G -- yes --> H[read again what a watcher shows]
    G -- no --> I[ask nothing: the page leaves by itself]
```

| What holds the person's data                         | Who forgets it                                                                                                                                    |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| The query cache (every toolkit list, record, search) | The app, once: `forgetQueriesOnViewerChange` (`src/app/forget-viewer-queries.ts`). A module writes nothing for it.                                |
| A store's own refs (an address book, a ledger)       | The store: `useResetOnViewerChange`, plus a ticket (`createRequestTickets`) so an answer still on the wire for the person who left cannot land.   |
| A page's own refs (a form, a one-time secret)        | The route: the layout remounts the page when one person replaces another, and takes it off the screen first when the new person may not be on it. |
| A keyed `fetchAny` (a write, a one-time secret)      | Its key ends in the viewer id, so a call of the person who left is never joined by the next person's.                                             |

A running `fetchAny` is never cancelled: a session that dies does so inside the failing call, and
cancelling it would make its caller see a success with nothing in it. Its cache entry goes once it
settles.

Also on a change of person: a question still open (`useDialogStore().declineAll`) is declined while its page is there, and a late answer carries no `ETag` for the new person (`hasAskerLeft`).

## Route guards

A route declares its requirement once, on its own record; `enforceRouteAccess` runs globally in `router.beforeEach` and applies `canAccess` (`src/kernel/route-access.ts`) to it. One predicate covers every case, and `AppNavigation` calls the same one to decide whether to show a link, so a visible link can never bounce you.

| Field                         | Effect                                                                        |
| ----------------------------- | ----------------------------------------------------------------------------- |
| `meta.access` absent          | No standing required.                                                         |
| `meta.access: 'auth'`         | Must be signed in. Redirects to sign-in on failure.                           |
| `meta.access: 'guest'`        | Must NOT be signed in. The sign-in screen itself.                             |
| `meta.access: 'open'`         | Anyone: a guest passes, and a signed-in visitor still has to hold `meta.can`. |
| `meta.can: [action, subject]` | Must hold that rule. Answered from the session's abilities.                   |

The client's copy has no authority: it decides what to RENDER, never what is allowed. Every request is re-evaluated server-side.

## Interceptor error handling

A failure that asks for no step-up goes to the credential's `onUnauthorized` (see above), whatever its status. A `403` is shown as a "forbidden" message, never as a server error. On a tier with accounts, after a `403` the credential re-reads `GET /account` (single flight, sent passive) and the store bumps `abilitiesSignal`, so a role taken away shows without a reload. A `5xx` is reported through `captureException()` and shown where the call site chose to show it (a toast or an in-place alert).

## Security properties provided

- **Transport**: in `jwt` mode a Bearer token the browser never attaches on its own; in `cookie` mode an `HttpOnly` cookie it does attach, which the backend guards with its `Origin` check.
- **No PII in the trackers**: the browser never identifies the visitor to Faro or Umami (`setUser` and `identify` are never called).

## External references

- [OWASP SPA Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html)

## Related pages

- [Sitemap & Access Control](./sitemap.md)
- [Request Flow](./request-flow.md)
- [State & Routing](./state-and-routing.md)
