---
source: src/infrastructure/utils/request-ticket.ts
source_sha256: 53246d1ab1654506957b08c7bb7d1a96e4e7dcc5bdc7d6a0f4ba4dbacbea4c35
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:14:38.746988+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/request-ticket.ts

## Purpose
Orders the answers of concurrent requests that write the same piece of state. Each request takes a ticket when it is sent, and its answer is applied only if no fresher answer has been applied since, so a slow old response can't overwrite a newer one. A reset acts as a barrier that invalidates all earlier tickets, keeping a late answer for a previous person out of the next person's store. The module is pure: no Vue, no timers.

## Key elements
- `createRequestTickets()`: factory returning a `RequestTickets` object. One instance orders one piece of state (e.g. a store's cart or list).
- `RequestTickets.take()`: takes the next ticket and returns a `RequestClaim`. Call it synchronously where the request is sent.
- `RequestTickets.reset()`: kills every ticket taken so far. The next ticket is the first of a new era.
- `RequestClaim`: a callable returned by `take()`.
  - Calling it returns `true` only if no reset happened since the request left and no fresher answer has been applied. On `true` it becomes the freshest applied answer. Call it once per answer.
  - `isSameEra()` returns whether no reset happened since the request left, even if a fresher answer already won.

## Relationships
None. The file has no dependency-graph neighbors and imports nothing.

## Notes
- Internal state is three counters: `issued` (newest ticket handed out), `applied` (newest applied ticket, or the barrier raised by a reset), and `era` (the reset count).
- `reset()` increments `era` and `issued`, then sets `applied = issued`. Tickets from before the reset fail the era check, and later tickets are numbered above the barrier.
- The claim check is not idempotent. A successful call sets `applied`, so a second call on the same claim returns `false`.
- Use `isSameEra()` when an answer that lost the freshness race is still valid for the same person.
- The claim is built with `Object.assign` so it is a single callable that also carries `isSameEra`.
