---
source: asyncapi.yaml
source_sha256: 07039765013e9f0700648deb58596f932f89d069a692868495f33329369cf644
context_sha256: d765495ae9bba8e27482b529b89139cfe6f514681e5b052ea6a6233f9a2fa617
generated_at: 2026-12-19T04:18:17.993732+00:00
model: claude-code:claude-sonnet-5-5
---

# asyncapi.yaml

## Purpose
The bundled AsyncAPI 3.0.0 contract for the real-time/event-driven flows of the Boilerplate Node Backend. It is a generated artifact, built by `npm run contracts:bundle` from a root source file, and must not be edited by hand.

## Key elements
- `asyncapi: 3.0.0`: the spec version.
- `id`: `urn:boilerplate-node-backend:asyncapi:contracts`.
- `info`: title "Boilerplate Node Backend Async Contracts", version `0.1.0`, maintainer contact, and the AGPL-3.0 license.
- `info.description`: says the channels are the full set, that each is implemented in the backend runtime, and that each documents what it carries and when.
- `info.tags`: a single `implemented` tag, for contracts already implemented in the backend runtime.
- `defaultContentType: application/json`: the default payload format.

The bundled content shown here has no `channels` section.

## Relationships
- `README.md` is the only graph neighbor. The file content itself doesn't show how the two connect.
- The bundle is regenerated with `npm run contracts:bundle`.
- Its version is kept the same as the OpenAPI root contract and every module fragment.

## Notes
- Don't edit this file directly. Change the source contract and re-run the bundle command.
- The version `0.1.0` is alpha, following SemVer §4, where `0.y.z` means initial development. The breaking-change check ignores the `version` field.
