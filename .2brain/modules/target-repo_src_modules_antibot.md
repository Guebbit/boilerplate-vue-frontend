---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/antibot/
files: 11
updated: 2026-12-14T12:54:07.782561+00:00
---

# src/modules/antibot/

## Purpose

The `antibot` module supplies the human-check (anti-bot) widget that forms use before submitting. It is a route-less UI module. It shows no challenge, an ALTCHA challenge or a Cloudflare Turnstile challenge, depending on the deployment's configuration, and it hands the host form a token once the visitor passes. It also adds a third-party note to the privacy page when Turnstile is in use.

## Key parts

- **`components/HumanCheck.vue`**: The provider-neutral widget. On mount it fetches the `antibot` config from `GET /config` and renders nothing (`none`), the ALTCHA web component (`altcha`) or Turnstile (`turnstile`). When the visitor passes, it emits `solved` with a token. The host form attaches that token to its own submit as `antibot-challenge-token`, via `withAntibotToken`. The widget never calls the protected route itself.
- **`components/TurnstileStorageNote.vue`**: Adds a note to the privacy page's cookies-and-storage table that names Cloudflare as a third party. It renders only when the configured provider is Turnstile. For any other provider, or while the public config is unknown, it renders nothing.
- **`config.ts`**: `fetchAntibotConfig` reads the provider configuration from the public config. It lives here, not in `src/infrastructure/http/antibot.ts`, because only this module's widget and storage note read it.
- **`challenge.ts`**: A thin wrapper around the antibot API's challenge call (`GET /antibot/challenge`). Vue files may not import `@api` directly (`no-restricted-imports`), so this wrapper makes the call for `HumanCheck.vue`.
- **`module.ts`**: The app-module manifest. It contributes the widget to the `human-check` slot, which every form that sends an antibot token renders. It also contributes the storage-table note to the privacy page.
- **`index.ts`**: The public barrel. It sets what sibling modules may import, so they use the published surface and don't reach into internals.
- **`tests/`**: Vitest specs.
  - `human-check.spec.ts` covers the widget's branch selection. It mocks the vendor widgets and `fetchAntibotConfig`.
  - `config.spec.ts` and `challenge.spec.ts` are the only places that check the config read and the challenge request reach their real endpoints.
  - `turnstile-storage-note.spec.ts` covers the note's conditional rendering.
  - `development-block.spec.ts` covers the development panel's human-check block. Its provider line must report what the config API actually answered, and it falls back to an explicit "unknown" before the API responds.

## How it connects

- **Repository root**: The module is registered through its `module.ts` manifest. Its widget fills the `human-check` slot, and its note fills a slot on the privacy page's storage table. It reads the provider from the public `GET /config` response and calls the API through `challenge.ts`.
- **`src/modules/account/`**: The dependency graph links the two modules. The evidence here doesn't show the details. Forms in other modules render the `human-check` slot and attach the emitted token to their own submit via `withAntibotToken`. Account is likely one such consumer, but that isn't confirmed here.

## Where to start

- `components/HumanCheck.vue`: It holds the core behavior, meaning the per-provider branching and the `solved` token contract.
- `module.ts`: It shows how the widget and the storage note plug into the app, and `index.ts` shows what the module exposes to other modules.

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
- `src/modules/antibot/config.ts` — Provides the human-check (antibot) provider configuration for the deployment, read from the public config. It lives in this module rather than `src/infrastructure/http/antibot.ts` because its only readers are this module's widget and its storage note.
- `src/modules/antibot/index.ts` — Public barrel for the `antibot` module. It defines what sibling modules may import from antibot, so they use the module's published surface and don't copy its logic or reach into its internals.
- `src/modules/antibot/module.ts` — App-module manifest for the `antibot` module, a route-less UI module. It contributes the human-check widget to the `human-check` slot, which every form that sends an antibot token renders. It also adds a note to the privacy page's storage table.
- `src/modules/antibot/tests/challenge.spec.ts` — A Vitest spec that checks `fetchAntibotChallenge` reaches the network edge: it issues a `GET` to `/antibot/challenge` and returns the parsed JSON. Its module doc says `human-check.spec.ts` mocks this function away, so this is the one place that proves the widget's call actually hits that endpoint.
- `src/modules/antibot/tests/config.spec.ts` — Vitest unit tests for `fetchAntibotConfig` from `src/modules/antibot/config.ts`. Per the file's module doc, `human-check.spec.ts` mocks `fetchAntibotConfig` away to test `HumanCheck.vue`'s own branching, so this spec is the only place that verifies the function actually reads from the public config.
- `src/modules/antibot/tests/development-block.spec.ts` — Vitest spec for the human-check (antibot) block of the development panel. It verifies that the block's provider line reports what the public config API actually answered, rather than a guess, and falls back to an explicit "unknown" message before the API has responded.
- `src/modules/antibot/tests/human-check.spec.ts` — Vitest unit tests for `HumanCheck.vue`, the provider-neutral human-challenge widget. The tests verify that the component picks the correct branch (nothing, ALTCHA, or Turnstile) based on the answer from `GET /config`. The vendor widgets themselves (`altcha`'s web component, Cloudflare's `window.turnstile`) are mocked out, because testing them would test a library rather than this component.
- `src/modules/antibot/tests/turnstile-storage-note.spec.ts` — Vitest spec for the `TurnstileStorageNote` component. The component names Cloudflare as a third party under the privacy page's storage table, and only when the human check is Turnstile. These tests verify that conditional rendering.

---
[[target-repo_INDEX|← target-repo index]]
