---
source: src/modules/personal-tokens/composables/use-permission-words.ts
source_sha256: 8220a097b29a46c93507484a37a0d0f19d4e16b4135568ea20e82368d9ab3489
context_sha256: 8bd151ade53e47b3914fb3cf1a3f8d8de980f6e8480ece9c9058ca75d4314639
generated_at: 2026-12-29T06:08:10.876268+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/personal-tokens/composables/use-permission-words.ts

## Purpose
A Vue composable that turns permission identifiers into human-readable, localized words. It's the single place where a permission's subject and action are translated, so the create form's list, the refusals and the list's chips all word permissions the same way.

## Key elements
- `usePermissionWords()` – composable that binds the wording helpers to the current locale via `useI18n()`. It returns `{ subjectWord, ruleWords }`.
- `subjectWord(subject)` – returns the translation at `permission-subject.<subject>` if one exists (checked with `i18n.te`). Otherwise it returns the raw subject string, so a subject this build doesn't word still displays.
- `ruleWords(id)` – takes a rule id in the contract's `<action>:<Subject>` form and splits it on `:`. It formats the result with the `personal-tokens-form.rule-words` message, passing `subject` (via `subjectWord`) and `action` (via `permission-action.<action>`). The module doc describes the output as `<subject>: <action>`.

## Relationships
- Consumed by `PersonalTokensTable.vue` (the list's chips) and `PersonalTokenCreate.vue` (the create form's list and refusals), per the module doc. The graph links both files to this one.
- `src/modules/personal-tokens/index.ts` is a graph neighbor. This file shows no direct interaction with it.
- Depends on `vue-i18n`. Subject names come from the module that owns each subject, and action names come from `permission-action`.

## Notes
- The action is translated with no existence check. A missing `permission-action.<action>` key falls back to whatever vue-i18n does for missing keys, unlike the subject, which falls back to the raw string.
- `id.split(':', 2)` defaults a missing action or subject to an empty string.
