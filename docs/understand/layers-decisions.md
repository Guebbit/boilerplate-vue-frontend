---
type: concept
audience: [developer]
---

# Layers: decisions the source does not argue

Part of [Layers](./layers.md): the decisions that no source file states for itself.

## Decisions the source files do not argue

### The session store is not the sign-in module, and neither holds the credential for the shell

The router guards read `isAuth` and the caller's own rules before any domain code runs, so those
are the bottom of the stack. The _user record_ — the editable `User`, its email, its avatar, the
endpoints that change it — is domain knowledge and lives in a module that owns accounts.

One store for both would give `infrastructure` a `User` entity and make the app shell reach into a
domain to render a name. So the core session store (`infrastructure/session.ts`) holds a
deliberately minimal projection instead:

```ts
viewer = { id, email, role, imageUrl, thumbnailUrl, verified, unverifiedLockAt };
```

The shell knows _someone is signed in, here is their display name and picture, here is their role
and whether their address is verified, and until when it can wait_. It does not know what a `User`
is, and deleting the account module does not break it.

What PROVES the session — the token or cookie, the refresh, the idle clock, sign-out — is not in
that store either. It is the sign-in module's credential store, which the
module hands to the shell as the one `session` credential (`AppModule.session`): the interceptors,
the step-up and the route guard ask it through `sessionCredential()`. A build with
no such module has no credential and is a guest everywhere. The core store only asks it
`hasSession()`.

### Each repository owns its own dictionary

The two repos synchronize the _choice_ of language — that is what `Accept-Language` does — and
nothing else. Neither depends on the other for its own strings, which is what lets either
boilerplate be recombined with a different counterpart.

The API's own copy never reaches this app. It resolves its own keys and puts finished text on the
wire, so a response arrives already translated and the client prints what it was sent. There is no
reserved `api.*` namespace holding the API's dictionary. The one case that needs this app's own
words — no response at all, a 401 with an empty body, a bare 502 — reads `api-errors.*` in this
app's dictionary, translatable for every language, including the ones this build does not bundle.

### Locales: files are defaults, the database overrides them

The decision is that bundled files are the floor and the API's rows are merged on top, per key, and that the app stays usable when the API is slow or absent. The mechanics (the deep merge, which languages exist, why no env list) are in [Internationalisation](./i18n.md#files-are-defaults-the-database-overrides-them).

## Read next

- [Layers](./layers.md)
