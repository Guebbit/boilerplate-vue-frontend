---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/antibot/
files: 11
updated: 2026-12-19T06:54:00.549120+00:00
---

# src/modules/antibot/

## Purpose

The `antibot` module provides the human check (anti-bot challenge) for the app's forms. It is a route-less UI module. It reads which provider the deployment uses (none, ALTCHA, or Cloudflare Turnstile) from the public config. It renders the matching widget and emits a token when the visitor passes. It also adds a third-party disclosure to the privacy page when Turnstile is in use.

## Key parts

- **`components/HumanCheck.vue`**: The provider-neutral widget.
  - On mount it fetches the `antibot` config from `GET /config`.
  - It renders nothing for `none`, the ALTCHA web component for `altcha`, or Cloudflare Turnstile for `turnstile`.
  - When the visitor passes, it emits `solved` with a token. The hosting form attaches that token to its own submit as `antibot-challenge-token`, via `withAntibotToken`. The widget never calls the protected route itself.
- **`components/TurnstileStorageNote.vue`**: Adds a note to the privacy page's cookies-and-storage table naming Cloudflare as a third party. It renders only when the configured provider is Turnstile. For any other provider, or while the config is unknown, it renders nothing.
- **`config.ts`**: `fetchAntibotConfig` reads the human-check provider configuration from the public config. It lives here, not in `src/infrastructure/http/antibot.ts`, because only this module's widget and storage note read it.
- **`challenge.ts`**: A thin wrapper around the antibot API's challenge call (`fetchAntibotChallenge`, a `GET` to `/antibot/challenge`). Vue files may not import `@api` directly (`no-restricted-imports`), so this file makes the call for `HumanCheck.vue`.
- **`module.ts`**: The app-module manifest. It contributes the widget to the `human-check` slot, which every form that sends an antibot token renders. It also contributes the storage note to the privacy page.
- **`index.ts`**: The public barrel. It defines what sibling modules may import, so they use the published surface and don't reach into internals.
- **`tests/`**: Vitest specs.
  - `human-check.spec.ts` checks the widget's branch selection, with the vendor widgets mocked.
  - `config.spec.ts` and `challenge.spec.ts` are the only places that prove the config and challenge functions actually hit the network edge, since the widget spec mocks them.
  - `turnstile-storage-note.spec.ts` checks the note's conditional rendering.
  - `development-block.spec.ts` checks that the development panel's antibot block reports what the public config API actually answered.

## How it connects

- **Repository root**: The module is registered as an app module through its `module.ts` manifest. It reads the public config via `GET /config` and the antibot API through `@api`, with `challenge.ts` standing in for the Vue components.
- **`src/modules/account/`**: The dependency graph links the two, so forms that send an antibot token can use the widget through the `human-check` slot. The evidence here doesn't say which account forms do this, or whether the link runs in one direction or both. Check `index.ts` and the account module's imports before relying on it.

## Where to start

- `module.ts`: shows what the module contributes (the `human-check` slot and the privacy-page note).
- `components/HumanCheck.vue`: holds the main behavior, including provider branching and the `solved` token flow.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_antibot["src/modules/antibot/"]
    m_src_modules_account["src/modules/account/<br/>99 files"]
    m_src_modules_antibot --- m_src_modules_account
    style m_src_modules_antibot stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_src_modules_account|src/modules/account/]]

## Files
- `src/modules/antibot/challenge.ts` — A thin wrapper that exposes the antibot API's challenge call to `HumanCheck.vue`. Vue files are barred from importing `@api` directly (`no-restricted-imports`), so this module holds the call on their behalf.
- `src/modules/antibot/components/HumanCheck.vue` — A provider-neutral human-challenge widget. On mount it fetches the `antibot` config from `GET /config` and renders whichever vendor is active: nothing for `none`, the ALTCHA web component for `altcha`, or Cloudflare Turnstile for `turnstile`. When the visitor passes, it emits `solved` with a token. The hosting form attaches that token to its own submit (as `antibot-challenge-token`, via `withAntibotToken`). The component never calls the protected route itself.
- `src/modules/antibot/components/TurnstileStorageNote.vue` — A small Vue component that adds a note to the cookies-and-storage table naming Cloudflare as a third party. It appears only when the configured human check is Cloudflare Turnstile. For any other provider, or while the public config is unknown, it renders nothing.
- `src/modules/antibot/config.ts` — Exposes the human-check (antibot) provider configuration for the deployment, read from the public config. It sits inside the antibot module rather than in `src/infrastructure/http/antibot.ts` because the only readers are this module's widget and its storage note.
- `src/modules/antibot/index.ts` — Public barrel for the `antibot` module. It defines what sibling modules may import from antibot, so they use the module's published surface and don't copy its logic or reach into its internals.
- `src/modules/antibot/module.ts` — App-module manifest for the `antibot` module, a route-less UI module. It contributes the human-check widget to the `human-check` slot, which every form that sends an antibot token renders. It also adds a note to the privacy page's storage table.
- `src/modules/antibot/tests/challenge.spec.ts` — A Vitest spec that checks `fetchAntibotChallenge` reaches the network edge: it issues a `GET` to `/antibot/challenge` and returns the parsed JSON. Its module doc says `human-check.spec.ts` mocks this function away, so this is the one place that proves the widget's call actually hits that endpoint.
- `src/modules/antibot/tests/config.spec.ts` — Vitest unit tests for `fetchAntibotConfig` from `src/modules/antibot/config.ts`. Its module doc says `human-check.spec.ts` mocks `fetchAntibotConfig` away to test `HumanCheck.vue`'s own branching. That makes this file the only place that proves the function actually reads the public config.
- `src/modules/antibot/tests/development-block.spec.ts` — Vitest spec for the human-check (antibot) block shown in the development panel. It checks that the block's provider line reports what the public config API actually answered, not a guess.
- `src/modules/antibot/tests/human-check.spec.ts` — Vitest unit tests for `src/modules/antibot/components/HumanCheck.vue`, the provider-neutral human-challenge widget. The tests check that the component picks the correct branch (nothing, ALTCHA, or Turnstile) from the answer of `GET /config`. The vendor widgets themselves are mocked, because testing them would test a library and not this component.
- `src/modules/antibot/tests/turnstile-storage-note.spec.ts` — Vitest spec for the `TurnstileStorageNote` component. The component names Cloudflare as a third party under the privacy page's storage table, and only when the human check is Turnstile. These tests verify that conditional rendering.

---
[[target-repo_INDEX|← target-repo index]]
