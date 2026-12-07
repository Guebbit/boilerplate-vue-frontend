/**
 * `scripts/pairing/paired-backend-path.ts` — where both halves of the pairing look for the other repo.
 *
 * One resolver serves two callers, `check-spec-identity.ts` (which hashes files under it) and
 * `check-references.ts`. A wrong answer is a false fork report, so what it does with a MISSING
 * value matters more than what it does with a present one.
 *
 * The order is the whole contract: the shell, then `.env`, then the sibling default.
 * `.env` is the case worth guarding: `npm run` never loads it, so the resolver reads it itself.
 * An empty value is the other: `.env-example` declares `BACKEND_PATH =` with no value, so every
 * `.env` copied from it defines the variable as `''`; resolved with `??` that would be
 * `path.resolve(cwd, '')` — this repo's own root, a directory that exists, so the sibling check
 * would compare the frontend against itself and report the backend's files as missing instead of
 * reporting that it could not find the backend.
 *
 * Every case runs against a throwaway working directory, so this checkout's own `.env` — which
 * really does set `BACKEND_PATH` in this worktree — never leaks into a test that expects the
 * sibling default.
 *
 * Mirrors `<paired-backend>/tests/unit/scripts/pairing/paired-frontend-path.test.ts` in the backend.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
    DEFAULT_BACKEND_PATH,
    resolveBackendPath
} from '../../../../scripts/pairing/paired-backend-path';

/** The throwaway working directory of the current case. */
let workingDirectory: string;

/** Where the sibling-directory convention resolves to from the current working directory. */
const sibling = (): string => path.resolve(workingDirectory, DEFAULT_BACKEND_PATH);

/**
 * Writes the current case's `.env`.
 *
 * @param contents - the file's full text
 */
const writeEnvironmentFile = (contents: string): void => {
    writeFileSync(path.join(workingDirectory, '.env'), contents);
};

beforeEach(() => {
    workingDirectory = mkdtempSync(path.join(tmpdir(), 'paired-backend-path-'));
    vi.spyOn(process, 'cwd').mockReturnValue(workingDirectory);
    vi.stubEnv('BACKEND_PATH', undefined);
});

afterEach(() => {
    rmSync(workingDirectory, { recursive: true, force: true });
});

describe('resolveBackendPath', () => {
    it('falls back to the sibling-directory convention when BACKEND_PATH is unset', () => {
        expect(resolveBackendPath()).toBe(sibling());
    });

    it('treats an empty BACKEND_PATH as unset, rather than as this repo', () => {
        vi.stubEnv('BACKEND_PATH', '');

        expect(resolveBackendPath()).toBe(sibling());
        expect(resolveBackendPath()).not.toBe(process.cwd());
    });

    it('treats a whitespace-only BACKEND_PATH as unset too', () => {
        vi.stubEnv('BACKEND_PATH', '   ');

        expect(resolveBackendPath()).toBe(sibling());
    });

    it('honours a relative override, resolved against the working directory', () => {
        vi.stubEnv('BACKEND_PATH', '.spec-sibling');

        // The shape ci.yml uses, where the sibling is checked out into the workspace
        expect(resolveBackendPath()).toBe(path.resolve(process.cwd(), '.spec-sibling'));
    });

    it('returns an absolute override unchanged', () => {
        vi.stubEnv('BACKEND_PATH', '/srv/checkouts/backend');

        expect(resolveBackendPath()).toBe('/srv/checkouts/backend');
    });

    it('always answers with an absolute path, whatever it was given', () => {
        for (const value of ['', '   ', 'relative/path', '/absolute/path']) {
            vi.stubEnv('BACKEND_PATH', value);
            expect(path.isAbsolute(resolveBackendPath())).toBe(true);
        }
    });

    it('reads BACKEND_PATH from .env, which npm run never loads', () => {
        writeEnvironmentFile('BACKEND_PATH=/srv/lanes/backend-worktree\n');

        expect(resolveBackendPath()).toBe('/srv/lanes/backend-worktree');
    });

    it('handles this repo\'s own .env spelling, with spaces around "="', () => {
        writeEnvironmentFile('BACKEND_PATH = /srv/lanes/backend-worktree\n');

        expect(resolveBackendPath()).toBe('/srv/lanes/backend-worktree');
    });

    it('lets the shell win over .env, so a one-off run needs no file edit', () => {
        writeEnvironmentFile('BACKEND_PATH=/srv/lanes/from-file\n');
        vi.stubEnv('BACKEND_PATH', '/srv/lanes/from-shell');

        expect(resolveBackendPath()).toBe('/srv/lanes/from-shell');
    });

    it("treats .env-example's empty declaration as unset, rather than as this repo", () => {
        writeEnvironmentFile('BACKEND_PATH =\nNODE_PORT=3000\n');

        expect(resolveBackendPath()).toBe(sibling());
        expect(resolveBackendPath()).not.toBe(workingDirectory);
    });

    it('merges nothing from .env into the environment', () => {
        writeEnvironmentFile('BACKEND_PATH=/srv/lanes/from-file\nPAIRED_PATH_PROBE=leaked\n');

        resolveBackendPath();

        expect(process.env.PAIRED_PATH_PROBE).toBeUndefined();
        expect(process.env.BACKEND_PATH).toBeUndefined();
    });
});
