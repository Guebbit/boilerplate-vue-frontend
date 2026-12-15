---
source: src/infrastructure/utils/request-ticket.ts
source_sha256: 53246d1ab1654506957b08c7bb7d1a96e4e7dcc5bdc7d6a0f4ba4dbacbea4c35
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:02:44.873008+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/request-ticket.ts

## Purpose
Orders the answers of concurrent requests that write the same state. Each request takes a ticket when it is sent, and its answer is applied only if no fresher answer has been applied since, so a slow old response cannot overwrite a newer one. A reset acts as a barrier that invalidates all earlier tickets, which keeps a late answer for a previous person out of the next person's store. The module is pure: no Vue, no timers.

## Key elements
- `createRequestTickets()`: factory that returns a `RequestTickets` object. It keeps private counters `issued`, `applied` and `era`.
- `RequestTickets`: one ordering for one piece of state, such as a store's cart or list.
  - `take()`: issues the next ticket and returns a `RequestClaim`. Call it synchronously where the request is sent.
  - `reset()`: kills every ticket taken so far. It bumps `era`, bumps `issued`, and sets `applied = issued`. The next ticket starts a new era.
- `RequestClaim`: a callable that also carries a property.
  - `claim()`: returns `true` only if no reset happened since the ticket was taken and the ticket is newer than the last applied one. A `true` result makes it the freshest applied ticket. Call it once per answer.
  - `claim.isSameEra()`: returns `true` if no reset happened since the ticket was taken, even when a fresher answer has already been applied.

## Relationships
No graph neighbors. The file is self-contained and has no imports.

## Notes
- Calling a claim more than once is not idempotent. After a successful call, the same claim returns `false`, because its ticket is no longer greater than `applied`.
- `isSameEra()` is for answers that are stale relative to a fresher one but still belong to the same person, so they can still be handled in some other way. The file does not say what that handling is.
- The claim is built with `Object.assign` so that it is a single callable that also has the `isSameEra` property.
