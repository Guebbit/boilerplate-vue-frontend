---
source: scripts/e2e/webhook-demo-secret.ts
source_sha256: 5fe2e04bbca83084edb09f7338947c3d6dc97a491b724f64f05c6194eb9832f4
context_sha256: d657f057d479c2dfca212b5de0da20f6094317c5727c061365e7752bd0c5250d
generated_at: 2026-12-14T09:38:39.509686+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/webhook-demo-secret.ts

## Purpose
Exports the signing secret of the seeded demo webhook subscription as a single constant. It mirrors the backend's `WEBHOOK_DEMO_SECRET` (defined in the paired backend's webhooks scenario), which is a fixed, public demo value. It sits in its own file so browser-run journeys can import it without pulling in Node-only code.

## Key elements
- `DEMO_WEBHOOK_SECRET` — string constant in `whsec_<base64>` form. The base64 part decodes to `demo-webhook-secret-do-not-use-in-production`.

## Relationships
- `scripts/e2e/webhook-sink.ts` — sits beside this file. It imports `node:http` and `node:crypto`, so it can't be loaded in the browser. That is the reason the secret lives in a separate file.
- `tests/e2e/specs/journeys/in3-a-note-fires-a-signed-webhook.cy.ts` — the journey that imports this secret. Journeys run in the browser.

## Notes
- The value must stay in sync with the backend's `WEBHOOK_DEMO_SECRET`. Nothing in this file enforces that.
- Keep the file free of Node-only imports, or the browser-side import breaks.
- It is a public demo value and must not be used in production.
