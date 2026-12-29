---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/ui/directives/
files: 1
updated: 2026-12-29T05:19:39.332301+00:00
---

# src/ui/directives/

## Purpose

`src/ui/directives/` holds custom Vue directives for the UI layer. At the moment it contains one directive, which fixes a keyboard-accessibility gap in Vuetify's `v-table`.

## Key parts

- **`focusable-scroll.ts`**: a Vue directive for the horizontally scrolling inner wrapper of a Vuetify `v-table`.
  - `v-table` scrolls inside an inner `.v-table__wrapper` div. That div is neither focusable nor named, so keyboard users can't scroll it. This is the axe rule `scrollable-region-focusable`.
  - The directive adds `tabindex=0` to that div. It can also add `role=region` and an accessible name.

## How it connects

The dependency graph shows no links to other modules. The directive's only stated relationship is to Vuetify's `v-table` markup, specifically its `.v-table__wrapper` element.

## Where to start

Read `focusable-scroll.ts`. It is the only file in the module, and its documented purpose explains the accessibility problem and what the directive changes.

## Connected modules
_(none)_

## Files
- `src/ui/directives/focusable-scroll.ts` — Vue directive that makes the horizontally scrolling inner wrapper of a Vuetify `v-table` keyboard-accessible. `v-table` scrolls inside an inner `.v-table__wrapper` div that is neither focusable nor named, so keyboard users can't scroll it (axe rule `scrollable-region-focusable`). The directive adds `tabindex=0` and, optionally, `role=region` plus an accessible name to that div.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
