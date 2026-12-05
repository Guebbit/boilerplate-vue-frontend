/**
 * Every cross-module e2e spec says which modules it needs, so removing a module by hand can find
 * the specs that go with it.
 *
 * `tests/e2e/specs/journeys/` walks several modules at once, so no module folder owns its specs.
 * Without a `// requires-module: a, b` line (or `none`) a journey hides what it borrows. The
 * checker's own cases live in `tests/unit/scripts/spec-headers.spec.ts`; this runs it on the real
 * tree.
 */
import { describe, expect, it } from 'vitest';
import { globSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { headerProblems, scannedSpecFiles } from '../../scripts/spec-headers';
import { moduleTiers } from '../../scripts/module-manifest';

/** The repo root, two levels above this file. */
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

describe('the requires-module headers of the e2e specs', () => {
    it('name only real modules, and every journey carries one', () => {
        expect(headerProblems(REPO_ROOT, Object.keys(moduleTiers))).toEqual([]);
    });

    // Canary: "no problems" must mean every spec was read, never that the scan found none.
    it('reads as many files as an independent glob finds', () => {
        const found = globSync('tests/e2e/specs/**/*.ts', { cwd: REPO_ROOT });

        expect(found.length).toBeGreaterThan(0);
        expect(scannedSpecFiles(REPO_ROOT)).toHaveLength(found.length);
    });
});
