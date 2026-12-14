---
source: scripts/e2e/webhook-tls.ts
source_sha256: 199be0b84732c6295fda81f94454900fbfe889d35e85ae18e35310fec340186e
context_sha256: 869faa8796de5f5ea94b0ecdec0f469108ed7160e5c6f3b1043ba28faa36b75a
generated_at: 2026-12-14T07:51:24.205852+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/webhook-tls.ts

## Purpose
Provides the TLS material for the demo webhook sink: a test CA plus a leaf certificate for `127.0.0.1` signed by that CA. Because every webhook URL is `https://`, a loopback receiver needs a certificate the backend trusts. The file lives alone so the code that serves the certificate and the code that reads it share a single reading of the PEM files.

## Key elements
- `TLS_DIRECTORY` (private): the `tls` directory next to this file, resolved via `import.meta.dirname`. It holds the synced copies of the PEM files.
- `readPem(name)` (private): reads one PEM file from `TLS_DIRECTORY` as a `Buffer`, synchronously, using `readFileSync`.
- `WEBHOOK_SINK_TLS` (exported): a `const` object with `ca` (`webhook-sink-ca.pem`), `cert` (`webhook-sink-cert.pem`) and `key` (`webhook-sink-key.pem`). Its shape matches the options `node:https` accepts. The files are read once, when the module is imported.

## Relationships
- `scripts/e2e/webhook-sink.ts`: the code that serves. It uses the leaf certificate and key for its HTTPS server.
- `scripts/e2e/webhook-tester.ts`: the code that reads. The live profile's `webhook-tester` is reached through a proxy that serves the same leaf.
- `tests/unit/scripts/e2e/webhook-sink.spec.ts` and `tests/unit/scripts/e2e/webhook-tester.spec.ts` are the unit specs for the two consumers above. They have no direct link to this file.

## Notes
- Never edit the three PEM files here. They are the backend's files, copied by its `sync:frontend` and compared by the spec-identity check. The backend regenerates them with `npm run tool -- scenario:tls`.
- The private key is public on purpose. It is only good for loopback.
- The backend trusts the CA through its development doubles, and only while the sink URL is set.
- A missing PEM file makes the import throw, because the reads happen at module load.
