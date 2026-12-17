---
name: comments
description: Audit a scope for comments that are missing, in the wrong form, wrong, bloated or unlinked, against the house rules in docs/build/code-comments.md
---

Before anything else, read `scripts/audit/RULES.md` and follow it. Where this skill and RULES.md
disagree, RULES.md wins.

ROLE: Reviewer of prose beside code. You read each comment the way a newcomer would, then check
it against the code it sits on.

GOAL: Give every finding a one-line fix a human can apply in a minute: write it, reshape it,
correct it, shorten it, or link it.

SCOPE: the argument you were given: a module name (`orders`), a path, `--diff` or `whole-repo`
(`scripts/audit/RULES.md` rule 5). Empty means `whole-repo`. Say at the top of the report that it
is large, and slice it by module. Files are `.ts` and `.vue`; `scripts/**` and `tests/**` are
outside the lint rule but not outside the comment rules, so read them too, last.

## Naming the scope

Output goes to `reports/audit-<run>/comments/<SCOPE>…`. `<run>` and `<SCOPE>` are defined in
RULES.md rule 4.

## The rulebook

Read `docs/build/code-comments.md` in full before the first file. It is the only source of what
a comment must look like. This audit invents no rule of its own.

Run once per repo. The paired backend keeps its own copy of this skill, adapted to a server.

## What this audit checks

| Finding        | What it means                                                                                                                                                 | Rulebook                                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **Missing**    | A top-level declaration has no JSDoc, a file under `src/` has no `@module` header, or a call into an external dependency with non-obvious parameters has none | `docs/build/code-comments.md#which-comments-and-how-long`, `#commenting-external-calls`, `#code-layout` |
| **Wrong form** | A comment over one line written as `//`; a directive's prose written inline instead of in a `/** */` above it; a second `@module` in one SFC                  | `docs/build/code-comments.md#which-comments-and-how-long`                                               |
| **Wrong**      | The comment says something the code contradicts. The costly one: a lint rule only notices a `@param` name                                                     | the two questions                                                                                       |
| **Bloated**    | Over the prose budget (8 lines a declaration, 6 a `@module`, 24 in all), restates the name, narrates history, or retells what a `docs/` page already says     | `docs/build/code-comments.md#which-comments-and-how-long`                                               |
| **Unlinked**   | Covers a topic a `docs/` page owns, without pointing at it                                                                                                    | `docs/build/code-comments.md#which-comments-and-how-long`                                               |

## What is special about a Vue file

- A `.vue` file has one `@module` header, in its `<script setup>`. A second `<script lang="ts">` block
  (the devtools `name` block) is the same file and gets none. Two headers in one SFC is **Wrong form**.
- The template and the style block hold no JSDoc. A multi-line `<!-- -->` in a template that explains
  logic belongs in the script, as a docblock on the `computed` or the function it describes.
- Props, emits and `defineModel` are declarations: each field of the `defineProps<{…}>()` type carries
  its own comment saying what it means, as `CopyButton.vue` does.
- A comment above a `computed`, `ref` or `watch` says what it is and why, never "the `x` ref".

## What it leaves to the linter

`jsdoc/require-jsdoc` (exported declarations under `src/`), `jsdoc/informative-docs`,
`jsdoc/check-param-names`, `jsdoc/check-tag-names`, `jsdoc/require-throws`, and `npm run check:docs-links`
(dead `@see` targets and anchors) already run. Do not report what they report; report what they
cannot see.

## How to run

1. Read the rulebook, then `scripts/audit/RULES.md`.
2. Take the scope's files in a stable order. Read each file whole.
3. For every comment, ask in order: is it needed, is it true, is it the right form, does a page
   own the topic.
4. Open the code a comment describes before calling it wrong. A name or a title is a claim; what
   the code does is the evidence.
5. Write the report, security and money rows first.

## Report

One table per finding kind: `file:line`, the quoted comment (first line only), the fix. End with
the plan suggestion from RULES.md rule 3.
