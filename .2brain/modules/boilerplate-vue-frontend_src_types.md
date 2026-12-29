---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/types/
files: 1
updated: 2026-12-29T05:19:21.018028+00:00
---

# src/types/

## Purpose

`src/types/` gives the app one import path, `@/types`, for its generated types. It collects the types generated from the REST client and the AsyncAPI feed. It defines no types of its own.

## Key parts

- `index.ts` is a barrel file. It re-exports the generated REST client types and the AsyncAPI feed types. Consumers import from `@/types` and don't need to know where each type is generated.

View-only types that belong to a single module aren't kept here. `realtime` and `webhooks` each define theirs in their own `types.ts`.

## How it connects

The dependency graph shows no links to other modules. `src/types/` imports nothing from the app's modules. Other code reaches it through the `@/types` alias. `realtime` and `webhooks` keep their view-only types in their own `types.ts` files, separate from this module.

## Where to start

Read `src/types/index.ts`. It shows which generated sources are exposed. Check it before you add a type here, because module-specific view types go in that module's `types.ts`.

## Connected modules
_(none)_

## Files
- `src/types/index.ts` — A barrel file that gathers the app's generated types, from the REST client and the AsyncAPI feed, behind one import path, `@/types`. It owns no types itself. View-only types that belong to a single module (`realtime`, `webhooks`) live in that module's own `types.ts`.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
