---
source: src/modules/antibot/components/HumanCheck.vue
source_sha256: e9f429ba28bb08a23e2c561a36bb14a2acb7307437de10cc050d966eb6bc121e
context_sha256: 5ed73db278a1b8c7ad9440d357b9c98660829b16eb968075f2e10bed39165722
generated_at: 2026-12-29T06:02:07.061037+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/components/HumanCheck.vue

## Purpose
A provider-neutral human-challenge widget. On mount it reads the `antibot` config from `GET /config` and renders the active vendor's widget: nothing for `none`, ALTCHA's web component for `altcha`, or Cloudflare Turnstile for `turnstile`. When a visitor passes, it emits `solved` with a token. The hosting form attaches that token to its own submit (as `antibot-challenge-token`, via `withAntibotToken`). This component never calls the route it protects.

## Key elements
- **Named script block**: a plain `<script>` that sets `name: 'HumanCheck'`, which `<script setup>` can't do. The name is used for devtools and `<KeepAlive>`.
- **Prop `resetSignal`** (number, default `0`): the hosting form raises it after a try has spent the check. A watcher then sets `askAgain`, resets the ALTCHA widget (`altchaElement.reset()`) or Turnstile (`turnstile.reset(id)`), and keeps focus on the same element.
- **Emit `solved(token)`**: fired by `onAltchaVerified` (reads `detail.payload` from ALTCHA's `verified` event) or by Turnstile's `callback`. Both clear `askAgain`.
- **`provider`**: a ref that stays `undefined` until the config arrives. The template renders only for `altcha` or `turnstile`.
- **`askAgain`**: drives an always-present `role="status"` paragraph showing `t('human-check.tick-again')`. It is set by `resetSignal` and by ALTCHA's `expired` event.
- **`TurnstileGlobal` / `turnstileGlobal()`**: a minimal typed view of `globalThis.turnstile` (`render`, `remove`, `reset`), read through a single narrowing cast.
- **`loadVendorScript(src)`**: injects a `<script>` once per `src`, tracked by `data-antibot-vendor` and `data-loaded`. Later callers reuse the first load. It rejects on load error.
- **`configureAltcha(challengeUrl)`**: calls `widget.configure({ challenge })`. The URL is `readApiUrl()` with any trailing slash removed, plus `challengeUrl`. It does nothing if `configure` isn't a function, which happens when the element never upgraded.
- **`renderTurnstile(siteKey)`**: renders Turnstile into `turnstileElement` and stores the widget id.
- **`mountProvider(provider, parameters)`**: dispatches on provider. ALTCHA needs `challengeUrl`. Turnstile needs `siteKey` and `scriptUrl`, and does nothing without them.
- **`onMounted`**: calls `fetchAntibotConfig()`, sets `provider`, waits for `nextTick`, then calls `mountProvider`. Any failure is caught and logged with `logger.warn`.
- **`onBeforeUnmount`**: removes the Turnstile widget if one was rendered.
- **Template**: wraps everything in `data-test="human-check-<provider>"`. It shows `<altcha-widget>` (listening to `@verified` and `@expired`) or a Turnstile container `<div>`, plus the status paragraph.

## Relationships
- `src/modules/antibot/config.ts`: supplies `fetchAntibotConfig()`, which returns the envelope with `provider` and `parameters` (`siteKey`, `scriptUrl`, `challengeUrl`).
- `src/modules/antibot/tests/human-check.spec.ts`: the spec for this component.
- Outside the neighbor list, it uses `readApiUrl` (runtime config), `logger`, `vue-i18n`, and the `altcha` package. Importing `altcha` registers the custom element as a side effect. The header also points to the backend docs `boilerplate-node-backend/docs/modules/antibot.md`.

## Notes
- `nextTick` is required before mounting. Setting `provider` only schedules the DOM update, so the widget refs are still `undefined` right after the assignment.
- Config or vendor-script failures are only logged. The widget stays absent, and the form's own submit reports the refusal.
- A solved check works once. After a try, the form raises `resetSignal`, the widget empties, and the status text asks the visitor to tick again.
- The status `<p>` is always in the DOM because a live region that is added together with its text isn't announced.
- The Turnstile types use a cast instead of `declare global`, because vue-tsc rejects ambient declarations inside `<script setup>`.
- ALTCHA fetches its challenge at each tick, so the challenge's short lifetime starts at the tick and a reset box never solves a spent challenge.
