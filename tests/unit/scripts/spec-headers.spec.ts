/**
 * `scripts/spec-headers.ts` — the `requires-module` header check.
 *
 * Runs against a scratch tree of a few files rather than this checkout: the point is which
 * headers it accepts and which it reports.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { headerProblems } from '../../../scripts/spec-headers';

/** The scratch checkout root, fresh per case. */
let root: string;

/** Write `content` at `relative` under the scratch root, creating the folders. */
const write = (relative: string, content: string): void => {
    const full = path.join(root, relative);
    mkdirSync(path.dirname(full), { recursive: true });
    writeFileSync(full, content);
};

beforeEach(() => {
    root = mkdtempSync(path.join(os.tmpdir(), 'spec-headers-'));
});

afterEach(() => {
    rmSync(root, { recursive: true, force: true });
});

describe('headerProblems', () => {
    const known = ['cart', 'orders'];

    it('reports a journey with no header', () => {
        write('tests/e2e/specs/journeys/a.cy.ts', 'it("x")\n');

        expect(headerProblems(root, known)).toEqual([
            'tests/e2e/specs/journeys/a.cy.ts has no "// requires-module: a, b" (or "none") line.'
        ]);
    });

    it('accepts `none` and real module names in a journey', () => {
        write('tests/e2e/specs/journeys/a.cy.ts', '// requires-module: none\n');
        write('tests/e2e/specs/journeys/b.cy.ts', '// requires-module: cart,  orders\n');

        expect(headerProblems(root, known)).toEqual([]);
    });

    it('reports a name that is not a module, anywhere under specs', () => {
        write('tests/e2e/specs/legacy.cy.ts', '// requires-module: cart, carts\n');

        expect(headerProblems(root, known)).toEqual([
            'tests/e2e/specs/legacy.cy.ts requires "carts", which is not a module.'
        ]);
    });

    it('does not demand a header outside journeys/', () => {
        write('tests/e2e/specs/keyboard.cy.ts', 'it("x")\n');

        expect(headerProblems(root, known)).toEqual([]);
    });

    it('has nothing to read when there is no specs folder', () => {
        expect(headerProblems(root, known)).toEqual([]);
    });
});
