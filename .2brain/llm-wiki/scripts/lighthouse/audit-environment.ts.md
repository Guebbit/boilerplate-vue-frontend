---
source: scripts/lighthouse/audit-environment.ts
source_sha256: 40f4bec505afdf005d263481abc1bd5a9da445bffaaca09bcf38fe04151830ef
context_sha256: c3da870b60f22f44b7c3ab09fbc37ec8a03616785d156704101603c98bb773f0
generated_at: 2026-12-14T07:54:28.690571+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/audit-environment.ts

## Purpose
Defines what the Lighthouse audit build is given: the environment variables (all URLs pointing at loopback) and the list of container-start generator scripts to run. It is split out of `build.ts` so the unit suite can import it without running the build.

## Key elements
- `AUDIT_BUILD_DIR` – the audit build's output folder name, `dist-lighthouse` (gitignored).
- `auditEnvironment(sinkPort)` – returns a `Record<string, string>` of env vars that override whatever a developer's `.env` bakes in:
  - `VITE_API_URL` is `backendOrigin()`.
  - `VITE_TOURS_ENABLED` is `'false'`.
  - `VITE_FARO_URL` is `sinkCollectUrl(sinkPort)`.
  - `VITE_UMAMI_SRC` is `sinkScriptUrl(sinkPort)`.
  - `VITE_UMAMI_WEBSITE_ID` is a fixed demo id.
  - `VITE_ROBOTS_INDEX` is `'true'`.
  - `VITE_SITEMAP_URL` is `<backendOrigin()>/sitemap/index.xml`.
- `generatorScripts(directory)` – lists files in `directory` matching `/-generate-.*\.sh$/`, sorts them, and returns their full paths in run order. The intended directory is `docker/docker-entrypoint.d`.
- `DEMO_UMAMI_WEBSITE_ID` (module-private) – the fixed demo Umami website id from `.env-example`, so the tracker has an id to work with.

## Relationships
- `scripts/e2e/ports.ts` – supplies `backendOrigin()`, used for the API URL and sitemap URL.
- `scripts/lighthouse/analytics-sink.ts` – supplies `sinkCollectUrl` and `sinkScriptUrl`, which point the Faro and Umami settings at the local analytics sink.
- `scripts/lighthouse/build.ts` – the consumer of this module. It builds with this environment and runs these generators.
- `tests/unit/scripts/lighthouse/audit-environment.spec.ts` – the unit test for this module.

## Notes
- Every URL is loopback, so the audit shows nothing depends on an outside host.
- `VITE_ROBOTS_INDEX` and `VITE_SITEMAP_URL` are read by `docker/docker-entrypoint.d/42-generate-robots.sh`.
- Generator order comes from the sorted filenames. The numeric prefixes (e.g. `42-`) therefore determine run order.
- `generatorScripts` uses `readdirSync` and `toSorted()`, so it reads the filesystem synchronously and needs a runtime that supports `toSorted`.
