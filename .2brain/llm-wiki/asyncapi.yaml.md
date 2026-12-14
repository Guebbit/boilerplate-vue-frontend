---
source: asyncapi.yaml
source_sha256: 07039765013e9f0700648deb58596f932f89d069a692868495f33329369cf644
context_sha256: e4378e01a16831c99b1d827678e25cb3f5070b43b03154cbb0e1fb0fe4794306
generated_at: 2026-12-14T07:32:57.119596+00:00
model: claude-code:claude-sonnet-5-5
---

# asyncapi.yaml

## Purpose
The bundled AsyncAPI 3.0.0 contract for the real-time/event-driven flows of the Boilerplate Node Backend. It is a generated artifact, produced by `npm run contracts:bundle` from `contracts/cookies.yaml`, and must not be edited by hand.

## Key elements
- `asyncapi: 3.0.0` and `id: urn:boilerplate-node-backend:asyncapi:contracts`: spec version and the contract's URN.
- `info`: title "Boilerplate Node Backend Async Contracts", version `0.1.0`, contact (Boilerplate maintainers, GitHub URL, `noreply@example.com`), and AGPL-3.0 license.
- `info.description`: states that the channels are the complete set of real-time flows, that each is implemented in the backend runtime, and that each documents what it carries and when.
- `info.tags`: a single `implemented` tag, meaning "Contracts already implemented in the backend runtime."
- `defaultContentType: application/json`: the default payload encoding.

## Relationships
- `CLAUDE.md` and `README.md` are graph neighbors. Nothing in this file's content references them directly. They are presumably where the contract workflow and the `contracts:bundle` command are documented.

## Notes
- The version `0.1.0` matches `openapi.yaml` and every module fragment. A comment in the file says it is alpha, in SemVer `0.y.z` initial development. The breaking-change check ignores this field.
- The visible content defines no `channels`, `operations`, or `components`. It contains only metadata and the default content type.
- To change the contract, edit the source under `contracts/` and re-run `npm run contracts:bundle`.
