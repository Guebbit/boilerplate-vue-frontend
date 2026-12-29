---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/demo/
files: 2
updated: 2026-12-29T05:17:20.177532+00:00
---

# scripts/demo/

## Purpose

`scripts/demo/` holds small helper scripts for running the paired backend in demo mode. They give end-to-end runs, or a person, a single reproducible way to start that backend. They also stop the backend's in-memory MongoDB from filling the machine's `/tmp`.

## Key parts

- **`run-backend.ts`** is the CLI behind `npm run backend:demo`.
  - It boots the paired backend's demo profile from this repo, with the backend path already resolved.
  - It pins the backend to the e2e port.
  - If no demo command is configured, it idles instead of exiting, so a readiness wait such as `start-server-and-test` still works.
- **`scratch-directory.ts`** provides a disk-backed, per-run scratch directory to use as `TMPDIR` for spawned demo backends.
  - `mongodb-memory-server` writes under `os.tmpdir()`, which is a small RAM-backed tmpfs. It only cleans up on a graceful `stop()`.
  - Killed backends leave about 200 MB each. Eventually `/tmp` fills and the next backend fails to boot with an obscure mongod `fassert`.
  - This file moves that data to a directory under the user's home cache and reclaims leaked directories.

## How it connects

- **`scripts/e2e/`**: `run-backend.ts` pins the backend to the e2e port and is meant to be run by `start-server-and-test`. Both fit the e2e flow of starting a backend and waiting for it to be ready. The scratch directory is meant for the demo backends this repo spawns.
- **`scripts/pairing/`**: the "paired backend" and its resolved path come from the pairing side. `run-backend.ts` relies on that resolution so callers don't need to know where the backend lives.

The evidence here doesn't say which exact functions are imported between these modules. Check the imports in each file for specifics.

## Where to start

Read `run-backend.ts` first. It is the entry point and shows how the demo backend is launched and what happens when no command is configured. Then read `scratch-directory.ts` for the reason demo backends need a disk-backed `TMPDIR`.

## Connected modules
```mermaid
flowchart LR
    m_scripts_demo["scripts/demo/"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_pairing["scripts/pairing/<br/>4 files"]
    m_scripts_demo --- m_scripts_e2e
    m_scripts_demo --- m_scripts_pairing
    style m_scripts_demo stroke-width:3px
```

[[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]] · [[boilerplate-vue-frontend_scripts_pairing|scripts/pairing/]]

## Files
- `scripts/demo/run-backend.ts` — A thin CLI wrapper (`npm run backend:demo`) that boots the paired backend's demo profile from this repo, so `start-server-and-test` (or a human) has one command with the backend path already resolved. It pins the backend to the e2e port and, when no demo command is configured, idles instead of exiting so the readiness wait still works.
- `scripts/demo/scratch-directory.ts` — Provides a disk-backed per-run scratch directory to use as `TMPDIR` for the demo backends this repo spawns. `mongodb-memory-server` writes its data under `os.tmpdir()` (a small RAM-backed tmpfs) and only cleans up on a graceful `stop()`. Killed backends leave ~200 MB behind each time, eventually filling `/tmp` and making the next backend fail on boot with an obscure mongod `fassert`. This file moves that data to a directory under the user's home cache and reclaims leaked directories.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
