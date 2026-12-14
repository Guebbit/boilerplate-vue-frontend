---
source: tests/unit/docker/robots-entrypoint.spec.ts
source_sha256: fbd7708151ad6ff0112f83964a5f1faacd2d75627f9bec7ae84dbb648fd2f640
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:00:14.073290+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/docker/robots-entrypoint.spec.ts

## Purpose
Vitest unit tests for the container entrypoint script `docker/docker-entrypoint.d/42-generate-robots.sh` and for the `docker/nginx.conf` that consumes its output. They pin down the indexing policy: off by default (`noindex, nofollow` on every response, crawling allowed in `robots.txt`), on only for an explicit truthy `VITE_ROBOTS_INDEX`, and no nginx location dropping the `X-Robots-Tag` header.

## Key elements
- `script` / `nginxConfig` – resolved path of the shell script under test, and the contents of `nginx.conf` read at load time.
- `root`, `configDirectory` – per-test temp directories used as `NGINX_HTML_ROOT` and `NGINX_CONF_DIR`; created in `beforeEach`, removed in `afterEach`.
- `run(environment)` – spawns `sh <script>` with a minimal environment (only `PATH`, the two directory variables, plus the given overrides) and asserts exit status 0.
- `robotsTxt()` / `robotsMap()` – read the generated `robots.txt` and the nginx `00-robots-tag.conf` map that sets `$robots_tag`.
- `countOf(header)` – counts occurrences of a string in `nginx.conf`.
- `describe('42-generate-robots.sh')` cases:
  - Default is `default "noindex, nofollow";` and `robots.txt` is `User-agent: *\nAllow: /\n`, with no sitemap line.
  - `false`, `FALSE`, `0`, `no`, `maybe` and the empty string all count as off.
  - `true`, `TRUE`, `1`, `yes` and `on` turn indexing on: the map's default is `""` and a `Sitemap:` line is added.
  - `VITE_SITEMAP_URL` is written as given.
  - With indexing on but no `VITE_SITEMAP_URL`, no sitemap is named, even if `VITE_API_URL` is set.
  - Withdrawing the setting on a later run returns to off.
  - A newline in the sitemap URL cannot inject a `Disallow` rule.
- `describe('nginx.conf and the robots header')` cases:
  - The count of `add_header X-Robots-Tag $robots_tag always;` must equal the count of the `X-Content-Type-Options "nosniff"` security-header lines, which must be at least 6.
  - `location = /robots.txt` must use `default_type text/plain` and `try_files $uri =404`, so it is never the SPA fallback.

## Relationships
No graph neighbors; this file is not linked to other files in the dependency graph. It only reads the two Docker files named above from the filesystem and runs the script in a subprocess.

## Notes
- The script runs with a stripped environment, so unset variables are really unset. The "withdrawn" test relies on this.
- The `add_header` check exists because nginx does not merge `add_header` across levels. The server and each location with its own headers repeat the whole set, so the robots header count must move with the security-header count.
- The `robots.txt` location check slices the config from `location = /robots.txt` to the first `}`, so it depends on that block staying a simple one with no nested braces.
