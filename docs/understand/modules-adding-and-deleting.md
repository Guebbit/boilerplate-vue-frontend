---
type: task
audience: [developer]
---

# Modules: adding and deleting a domain

Part of [Modules](./modules.md): what adding or deleting a whole domain touches.

## Adding and deleting a domain

One folder, in both directions (`npm run regenerate` rewrites the registry). The procedure — the manifest fields and the commands —
is [Adding & removing a module](../build/module-lifecycle.md). What belongs here is
what the exercise taught.

The template to copy is `src/modules/notes` ([The module template](./modules.md#the-module-template)): a small note domain with a list, a detail, a create
form, an edit form (with a cover upload) and one public screen, a store over the generated client,
the Zod schemas, the response-schema rows, a provide/inject pair and both
languages. [Its page](../modules/notes.md) says what it does. It has a barrel exporting all of it (unused on purpose); every tier carries it, so copy it first. Copy
the folder, rename it, and delete the screens you do not need; delete the folder, once you have your own domain.

A new module also declares its `devBlocks` in its `module.ts`, the blocks the development panel on Home
draws for it; a removed module takes its blocks with it. `tests/unit/app/development-panel.spec.ts` fails on a module with none.
A line that shows a live fact (the session mode, the human check) gives a `detail` accessor, read each time the panel draws, so it follows the public config once that loads; the kernel never names a module's setting.

```mermaid
flowchart LR
    Add["add a domain"] --> A1["copy src/modules/notes"] --> A2["npm run regenerate"]
    Del["delete a domain"] --> D1["remove its folder"] --> D2["npm run regenerate"] --> D3["type-check, build and parity gate name what still points at it"]
```

### A build with zero modules

The shell is meant to run with `enabledModules: []`. `tests/unit/app/app-without-modules.spec.ts`
mounts `App` on the real router, pinia, i18n and Vuetify with the registry mocked empty, and holds
what a strip must leave:

| Renders                                                                                                      | Does not                                                              |
| ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| `/en` as an empty `#home-page` (nothing contributes to the `home` slot; a development server adds the panel) | A sign-in or sign-out entry in the navigation                         |
| The footer links, without the operator line                                                                  | An operator line                                                      |
| An unknown path as the Error page (404)                                                                      | Any request to `/account*`, `/locales*`, `/antibot*` or `/analytics*` |
| The language switcher, over the bundled languages                                                            | The backend's extra languages                                         |

The spec carries no `requires-module` header on purpose: it must survive every strip.

A spec that holds for every build stays; one that needs a module's data says so on a header, and
`// requires-module: <names>` is what you grep to delete it with that module. The
module-owned factories in `tests/support/unit/fixtures-<module>.ts` follow the same rule.

How it was proven, and how to run it again: delete every module from a scratch copy of both repos (the folders, backend first, `npm run regenerate` there with `FRONTEND_PATH` on the scratch
frontend, then the same in the frontend and its own `npm run regenerate`), and run `vue-tsc --build --force`, `npm run lint`, `npm run test:unit` and
`npm run build-only` in the frontend scratch. All four exit 0. The scratch needs its own git index
(`lint` and the docs checks read `git ls-files`), and a comment in the shell may not name a module's
file: write `<module>/routes.ts`, or name the shell-side hook instead (`local/comment-links`).

::: tip Run a deletability test after any significant change
Delete two or three domains on a throwaway copy and see what breaks. Nothing in the suite checks
this, and every finding above was invisible to lint, to `vue-tsc` and to a fully green run — the
dead links most of all. The procedure is
[Re-running the deletability check](../build/module-lifecycle-removing.md#re-running-the-deletability-check).
:::

## Read next

- [Modules](./modules.md)
