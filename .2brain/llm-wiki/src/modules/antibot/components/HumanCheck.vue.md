---
source: src/modules/antibot/components/HumanCheck.vue
source_sha256: 5ce29444a0f46812a83a9965de44dade0e5bb4a50c597f3df0b7fce15c029220
context_sha256: d715ce2ceedf5c7a6ef272c3e4f681ae870ec3b045e52fff8125f650b465f38b
generated_at: 2026-12-14T10:36:42.322522+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/components/HumanCheck.vue

## Purpose
A provider-neutral human-challenge widget. On mount it fetches the `antibot` config from `GET /config` and renders whichever vendor is active: nothing for `none`, the ALTCHA web component for `altcha`, or Cloudflare Turnstile for `turnstile`. When the visitor passes, it emits `solved` with a token. The hosting form attaches that token to its own submit (as `antibot-challenge-token`, via `withAntibotToken`). The component never calls the protected route itself.

## Key elements
- **Dual script blocks**: a plain `<script>` block sets `name: 'HumanCheck'` (for devtools and `<KeepAlive>`), and `<script setup>` holds the logic.
- **`emit('solved', token)`**: the component's only output. It fires with the ALTCHA payload or the Turnstile token.
- **`provider`** (ref): `undefined` while the config loads, then the provider name. It drives the template's `v-if`/`v-else-if` branches.
- **`altchaElement` / `turnstileElement`** (refs): the mounted `<altcha-widget>` and the Turnstile container `div`.
- **`turnstileGlobal()`**: reads `globalThis.turnstile` through a narrowing cast to the local `TurnstileGlobal` interface (`render`, `remove`). It uses no `declare global` because vue-tsc rejects ambient declarations inside `<script setup>`.
- **`loadVendorScript(src)`**: injects a `<script>` once per `src`, tracked by `data-antibot-vendor` and `data-loaded` attributes. Later calls reuse the first load. It rejects on a load error.
- **`configureAltcha()`**: calls `fetchAntibotChallenge()` and passes the result to `widget.configure({ challenge })`. The widget's own URL fetch is not used. It returns early if the widget is missing or not upgraded (no `configure` function).
- **`onAltchaVerified`**: reads `detail.payload` from ALTCHA's `verified` event and emits it. It ignores an empty payload.
- **`renderTurnstile(siteKey)`**: calls `turnstile.render` into the container. Its `callback` emits the solved token.
- **`mountProvider`**: dispatches to ALTCHA or Turnstile. For Turnstile it needs both `siteKey` and `scriptUrl`, and silently does nothing if either is missing.
- **`onMounted`**: fetches the config, sets `provider`, waits for `nextTick`, then mounts the provider. Any failure is caught and logged with `logger.warn`.
- **`onBeforeUnmount`**: removes the Turnstile widget by its id.

## Relationships
- **`src/modules/antibot/config.ts`**: provides `fetchAntibotConfig`, which supplies `provider` and `parameters` (`siteKey`, `scriptUrl`).
- **`src/modules/antibot/challenge.ts`**: provides `fetchAntibotChallenge`, which supplies the ALTCHA challenge envelope.
- **`src/modules/antibot/index.ts`**: sits in the same module. The header comment names `withAntibotToken` as how hosting forms attach the emitted token.
- **`src/modules/antibot/tests/human-check.spec.ts`**: the component's test file. The template exposes `data-test="human-check-altcha"` and `data-test="human-check-turnstile"` hooks.
- **`src/modules/account/tests/use-password-breach-check.spec.ts`**: a graph neighbor. Its link to this file is not shown in the file content.

## Notes
- `nextTick` is required, not defensive. Setting `provider` only schedules the DOM branch, so the widget refs are still `undefined` right after the assignment.
- Failures (API unreachable, vendor script blocked) are only logged. The widget stays absent, and the health banner and the form's own submit report the problem.
- The `altcha` import runs `customElements.define` at import time. A widget whose script failed to load stays an unupgraded element, which is why `configureAltcha` checks `typeof widget.configure`.
- The challenge object is passed to `configure` without a cast. The generated `AntibotChallenge` type matches ALTCHA's `Challenge` shape.
- The file's header comment calls this "Rung 3 of the ladder". The ladder itself is documented in the paired backend's page.
