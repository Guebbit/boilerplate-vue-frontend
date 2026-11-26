// requires-any-module
/**
 * `eslint-suppressions.json` freezes today's hits of the UI-guideline rules (`local/field-autofill`
 * and its siblings) so a NEW hit fails while an old one waits for the fix pass. The list may only
 * shrink: `eslint --prune-suppressions` (in `lint:fix` and in lint-staged) removes a fixed hit.
 *
 * Three guards against the file growing by accident:
 * - every rule id in it is on {@link FROZEN_RULES}, which catches a stray `eslint --suppress-all`;
 * - every path in it exists, because ESLint never reports a deleted file's entry;
 * - each rule's total is at most its ceiling. Lower a ceiling when convenient; never raise one.
 *
 * Shared rule ids (`no-restricted-syntax`, `no-restricted-properties`, `better-tailwindcss/…`) are
 * never frozen: one id would freeze every future ban under it. A hit there takes a reasoned
 * `eslint-disable-next-line` instead.
 *
 * @see docs/build/design-lint.md#the-frozen-list
 */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

/** The repo root (tests run from it). */
const ROOT = process.cwd();

/** The one rule list a suppression may name, and the most hits each may freeze. */
const FROZEN_RULES: Record<string, number> = {
    'local/field-autofill': 142,
    'local/no-number-input': 7,
    'local/submit-button': 0,
    'local/navigation-is-a-link': 2,
    'local/img-dimensions': 4
};

/** The file's shape: path, then rule id, then how many hits are frozen there. */
type Suppressions = Record<string, Record<string, { count: number }>>;

/** The committed file, parsed. */
const suppressions = JSON.parse(
    readFileSync(path.join(ROOT, 'eslint-suppressions.json'), 'utf8')
) as Suppressions; // narrowed by the shape ESLint writes: `{ [file]: { [rule]: { count } } }`

/** Every `[path, rule, count]` row of the file. */
const rows = Object.entries(suppressions).flatMap(([file, rules]) =>
    Object.entries(rules).map(([rule, { count }]) => ({ file, rule, count }))
);

describe('eslint-suppressions.json', () => {
    it('names only the frozen UI-guideline rules', () => {
        const stray = rows.filter(({ rule }) => !(rule in FROZEN_RULES)).map(({ rule }) => rule);

        expect([...new Set(stray)]).toEqual([]);
    });

    it('names only files that exist', () => {
        const missing = Object.keys(suppressions).filter(
            (file) => !existsSync(path.join(ROOT, file))
        );

        expect(missing).toEqual([]);
    });

    it.each(Object.entries(FROZEN_RULES))(
        'freezes at most the ceiling of %s (%i)',
        (rule, ceiling) => {
            const total = rows
                .filter((row) => row.rule === rule)
                .reduce((sum, row) => sum + row.count, 0);

            expect(total).toBeLessThanOrEqual(ceiling);
        }
    );
});
