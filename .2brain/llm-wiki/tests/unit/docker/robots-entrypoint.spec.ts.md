---
source: tests/unit/docker/robots-entrypoint.spec.ts
source_sha256: fbd7708151ad6ff0112f83964a5f1faacd2d75627f9bec7ae84dbb648fd2f640
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:14:49.819677+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/docker/robots-entrypoint.spec.ts

## Purpose
Vitest unit tests for the container's robots handling. They cover the entrypoint script `docker/docker-entrypoint.d/42-generate-robots.sh` and the `docker/nginx.conf` that reads what the script writes. Indexing is off by default: every response carries a noindex header while crawling stays allowed. It turns on only for an explicit `true`. The tests also check that no nginx location drops the header.

## Key elements
- `script`, `nginxConfig`: the resolved path to the entrypoint script, and the contents of `docker/nginx.conf` read once at load.
- `root`, `configDirectory`: temp directories used as the web root and the nginx include folder. `beforeEach` creates them and `afterEach` removes them.
- `run(environment)`: runs the script with `sh` and a minimal environment (`PATH`, `NGINX_HTML_ROOT`, `NGINX_CONF_DIR`, plus the given variables). It asserts exit status 0.
- `robotsTxt()`, `robotsMap()`: read the generated `robots.txt` and the generated `00-robots-tag.conf` nginx map.
- `countOf(header)`: counts how many times a string occurs in the nginx config.
- `describe('42-generate-robots.sh')` cases:
  - The default output has `default "noindex, nofollow";` and a `robots.txt` of `User-agent: *\nAllow: /\n` with no sitemap, even when `VITE_SITEMAP_URL` is set.
  - `false`, `FALSE`, `0`, `no`, `maybe` and the empty string all count as off.
  - `true`, `TRUE`, `1`, `yes` and `on` turn indexing on. The map gets `default "";` and `robots.txt` gets a `Sitemap:` line.
  - `VITE_SITEMAP_URL` is written as given.
  - With indexing on but no `VITE_SITEMAP_URL`, no sitemap is named, even if `VITE_API_URL` is set.
  - Withdrawing the setting reverts the output to noindex.
  - A newline in the sitemap URL can't inject a `Disallow` rule.
- `describe('nginx.conf and the robots header')` cases:
  - `add_header X-Robots-Tag $robots_tag always;` appears as many times as the `X-Content-Type-Options` security header block, with at least 6 blocks.
  - The `location = /robots.txt` block sets `default_type text/plain` and uses `try_files $uri =404`, so it never hits the SPA fallback.

## Relationships
No graph neighbors are listed for this file. It imports no project modules. It only imports Vitest and Node built-ins, and it reaches the code under test through the filesystem and `sh`.

## Notes
- The script gets only the variables a test passes. Nothing leaks in from the host except `PATH`.
- The header-count test exists because nginx `add_header` doesn't merge across levels. The server and every location that sets its own headers repeat the whole set. If the two counts diverge, some response loses `X-Robots-Tag`.
- The `/robots.txt` check slices from `location = /robots.txt` to the first `}`. It depends on that block's layout in `nginx.conf`.
