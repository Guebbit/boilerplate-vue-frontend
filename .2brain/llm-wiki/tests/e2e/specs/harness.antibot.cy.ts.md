---
source: tests/e2e/specs/harness.antibot.cy.ts
source_sha256: 2a4493576e543ab85958d65ab4b4f774171e680a6f6937ae6b421fc4b204a0d7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:43:20.730748+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/harness.antibot.cy.ts

## Purpose
A Cypress end-to-end spec that checks the antibot run's backend really boots with the human-challenge provider enabled. Every `*.antibot.cy.ts` spec depends on that provider. The functional run never executes this spec (`ANTIBOT_SPEC_GLOBS`). The file's own comment says it proves the shard/matrix entry is wired correctly. Without it, a mis-wired run would pass every antibot journey's "provider is off" branch silently.

## Key elements
- `describe('The antibot run')`: the only suite. Its `beforeEach` visits `/en`.
- Test `boots a backend whose human-challenge provider is altcha, and serves its challenge`:
  - Reads `apiUrl` through `cy.env(['apiUrl'])`.
  - Requests `${apiUrl}/config` and asserts `body.antibot.provider` equals `'altcha'`.
  - Requests `${apiUrl}/antibot/challenge` and asserts the status is `200`.

## Relationships
The graph lists no neighbors, so the file has no tracked dependencies on other files. At runtime the spec depends on:
- a backend that exposes the `/config` and `/antibot/challenge` endpoints;
- an `apiUrl` Cypress environment value;
- a frontend that serves `/en`.

## Notes
- The header comment `// requires-module: none` declares that no extra module is required.
- The `ANTIBOT_SPEC_GLOBS` list is mentioned in the header comment as the reason the functional run never sees this spec.
- Because it only runs in the antibot run, it fails if the provider is off or not `altcha`.
