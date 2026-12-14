---
source: scripts/e2e/webhook-demo-secret.ts
source_sha256: 5fe2e04bbca83084edb09f7338947c3d6dc97a491b724f64f05c6194eb9832f4
context_sha256: 0c82403f8abb8339c8146e3ba63b70cbb979e4a2c3e72bf551d5798cba635ddc
generated_at: 2026-12-14T07:50:49.910309+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/webhook-demo-secret.ts

## Purpose
Exports the signing secret of the seeded demo webhook subscription as a single constant. The value mirrors the backend's `WEBHOOK_DEMO_SECRET` (in `<paired-backend>/scenarios/webhooks.ts`) and is a fixed, public demo value. Its `whsec_` half decodes to `"demo-webhook-secret-do-not-use-in-production"`.

## Key elements
- `DEMO_WEBHOOK_SECRET` — string constant in `whsec_<base64>` form.

## Relationships
- `scripts/e2e/webhook-sink.ts` sits beside this file. The sink imports `node:http` and `node:crypto`, so it can only run in Node. This file was split out so journeys can import the secret without pulling in those Node-only modules.
- The file itself has no imports.

## Notes
- This file exists as a standalone module because journeys run in the browser, and importing the sink would bring Node-only dependencies into browser code. Keep Node-only imports out of this file.
- The value must stay in sync with the backend's `WEBHOOK_DEMO_SECRET`. The file does not enforce this.
- The secret is a public demo value and is not for production use.
