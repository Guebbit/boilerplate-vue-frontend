---
source: scripts/lighthouse/audit-environment.ts
source_sha256: 40f4bec505afdf005d263481abc1bd5a9da445bffaaca09bcf38fe04151830ef
context_sha256: c3da870b60f22f44b7c3ab09fbc37ec8a03616785d156704101603c98bb773f0
generated_at: 2026-12-14T09:42:24.379873+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/audit-environment.ts

## Purpose
Defines what the Lighthouse audit build is given: the environment variables (all URLs pointing at loopback) and which container-start generator scripts it runs. It is split out of `build.ts` so the unit suite can import it without running the build.

## Key elements
- `AUDIT_BUILD_DIR` — the audit build's output folder name, `'dist-lighthouse'` (gitignored).
- `DEMO_UMAMI_WEBSITE_ID` (private) — fixed demo Umami website id from `.env-example`, so the tracker has an id to work with.
- `auditEnvironment(sinkPort)` — returns a `Record<string, string>` of env vars:
  - `VITE_API_URL` is `backendOrigin()`.
  - `VITE_TOURS_ENABLED` is `'false'`.
  - `VITE_FARO_URL` is `sinkCollectUrl(sinkPort)`.
  - `VITE_UMAMI_SRC` is `sinkScriptUrl(sinkPort)`.
  - `VITE_UMAMI_WEBSITE_ID` is the demo id.
  - `VITE_ROBOTS_INDEX` is `'true'`.
  - `VITE_SITEMAP_URL` is `${backendOrigin()}/sitemap/index.xml`.
- `generatorScripts(directory)` — lists files in `directory` (meant to be `docker/docker-entrypoint.d`) whose names match `/-generate-.*\.sh$/`, sorted, as full paths, in run order.

## Relationships
- Imports `backendOrigin` from `scripts/e2e/ports.ts` for the API and sitemap URLs.
- Imports `sinkCollectUrl` and `sinkScriptUrl` from `scripts/lighthouse/analytics-sink.ts` to point the Faro and Umami settings at the local analytics sink.
- `scripts/lighthouse/build.ts` is the build script this module was split from. It supplies the environment and generator list.
- `tests/unit/scripts/lighthouse/audit-environment.spec.ts` is the unit suite for this module.

## Notes
- The returned environment overrides whatever a developer's `.env` bakes in. With every URL on loopback, the audit shows that nothing depends on an outside host.
- `VITE_ROBOTS_INDEX` and `VITE_SITEMAP_URL` are read by `docker/docker-entrypoint.d/42-generate-robots.sh`.
- Generator order comes from `.toSorted()` on file names, so the numeric prefixes (e.g. `42-`) in the entrypoint directory set the run order.
