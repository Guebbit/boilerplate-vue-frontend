---
source: src/modules/account/composables/use-method-label.ts
source_sha256: d0ec4470865aa62007da634a66906cee8d2691edad17703fc71f1be808efba71
context_sha256: e51eef7b00de06b46d60b7b3c473cbf46e47adcb4946995b43e4a17292aa6c06
generated_at: 2026-12-14T10:11:39.765252+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/composables/use-method-label.ts

## Purpose
Turns a two-factor method's wire name (e.g. `'email'`, `'totp'`) into display copy without branching on which method it is. If a locale key `two-factor.method-<name>` exists, its translation is used. Otherwise the raw wire string is returned, so a method added later (e.g. `sms`) stays readable with no code change here.

## Key elements
- `useMethodLabel()` — composable that calls `useI18n()` and returns `{ methodLabel }`, resolved against the active locale.
- `methodLabel(method: string): string` — builds the key `two-factor.method-${method}`. It returns `i18n.t(key)` if `i18n.te(key)` is true, and `method` itself otherwise.

## Relationships
- Consumed by the 2FA UI in `src/modules/account/components/ProfileTwoFactor.vue` and `src/modules/account/views/TwoFactorChallenge.vue`, which are the graph neighbors that depend on it. These presumably call it to render method names.
- `src/modules/account/index.ts` and `tests/cross-cutting/module-map.spec.ts` are also linked in the dependency graph. The file shows no further interaction with them.
- Depends on `vue-i18n` (`useI18n`) for translation and key lookup.

## Notes
- It is a composable rather than a pure helper taking `t`, because resolving copy is an i18n concern and passing `t`/`te` around would only move the dependency into the arguments.
- `te` is called as `i18n.te(...)` and not destructured. Its method-shorthand signature carries an implicit `this`, which destructuring would unbind.
- It must be called in a context where `useI18n()` is valid (e.g. component `setup`).
- Known locale keys are `two-factor.method-email` and `two-factor.method-totp`. Any other name falls back to the raw string.
