---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/ui/
files: 2
updated: 2026-12-29T05:19:26.157699+00:00
---

# src/ui/

## Purpose

`src/ui/` holds framework-light building blocks for the UI layer: a Pinia-backed dialog service that replaces `globalThis.confirm()`, and a set of shared UI types. Both are deliberately kept free of rendering concerns so they can be used and tested without a component tree.

## Key parts

- **`dialog.ts`**: A Pinia store providing an async, themeable, queued alternative to `globalThis.confirm()`.
  - Callers push a request and await a boolean promise.
  - The store holds only the queue and the promises.
  - It imports no Vuetify and knows nothing about rendering, so it can be tested in jsdom without mounting components.
- **`types.ts`**: Type-only shared definitions used across organisms and molecules.
  - It covers the theme colour typing, the accent type, a detail-row shape, and a filter-type helper.
  - It is a separate module so neither side of the organism/molecule union has to import the other.

## How it connects

The dependency graph lists no connections for this module. Based on the file descriptions:

- `types.ts` is consumed by organisms and molecules.
- `dialog.ts` is a store that callers use directly. Something else must render the queued requests, but nothing in the evidence shows what.

## Where to start

- **`dialog.ts`**: read it first for the request/promise queue pattern and the reasoning behind keeping rendering out of the store.
- **`types.ts`**: skim it next to see the shared types that the organism and molecule layers depend on.

## Connected modules
_(none)_

## Files
- `src/ui/dialog.ts` — A Pinia store that provides an async, themeable, queued replacement for `globalThis.confirm()`. Callers push a request and await a boolean promise. The store only holds the queue and the promises. It imports no Vuetify and knows nothing about rendering, so it can be tested in jsdom without a component tree.
- `src/ui/types.ts` — Shared UI-layer types used across organisms and molecules. They live in their own module so that neither side of the union has to import the other. The file is type-only: it holds the theme colour typing, the accent type, a detail-row shape, and a filter-type helper.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
