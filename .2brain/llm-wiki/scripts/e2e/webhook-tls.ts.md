---
source: scripts/e2e/webhook-tls.ts
source_sha256: 199be0b84732c6295fda81f94454900fbfe889d35e85ae18e35310fec340186e
context_sha256: 869faa8796de5f5ea94b0ecdec0f469108ed7160e5c6f3b1043ba28faa36b75a
generated_at: 2026-12-14T09:39:11.669647+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/webhook-tls.ts

## Purpose
Holds the TLS material for the demo webhook sink: a test CA and a leaf certificate for `127.0.0.1` signed by that CA. Webhook URLs are always `https://`, so a loopback receiver needs a certificate the backend trusts. The file reads the PEM files once and exports them in the shape `node:https` options expect, so the serving code and the reading code share one reading of the files.

## Key elements
- `WEBHOOK_SINK_TLS`: exported `as const` object with `ca`, `cert` and `key`, each a `Buffer`. They are read synchronously at import time from `webhook-sink-ca.pem`, `webhook-sink-cert.pem` and `webhook-sink-key.pem`.
- `TLS_DIRECTORY` (private): the `tls` directory next to this file, resolved via `import.meta.dirname`.
- `readPem` (private): reads one named file from `TLS_DIRECTORY` as bytes.

## Relationships
- `scripts/e2e/webhook-sink.ts` is the code that serves. It uses the leaf certificate and key.
- `scripts/e2e/webhook-tester.ts` is the code that reads. It uses the same material.
- The header comment says the backend trusts the CA through its development doubles while the sink URL is set. It also says the live profile's `webhook-tester` is reached through a proxy that serves the same leaf.
- `tests/unit/scripts/e2e/webhook-sink.spec.ts` and `tests/unit/scripts/e2e/webhook-tester.spec.ts` are the unit specs for those two modules.

## Notes
- Never edit the three PEM files here. They are the backend's, copied by its `sync:frontend` and compared by the spec-identity check. The backend regenerates them with `npm run tool -- scenario:tls`.
- The private key is public on purpose and is only good for loopback.
- Reading happens at module load, so a missing PEM file makes the import throw.
