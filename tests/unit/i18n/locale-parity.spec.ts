/**
 * The two dictionaries stay in step, and the code reads only keys that exist: `en` and `it` declare the
 * same leaf keys in every place both exist, and every literal key a `t()` call reads is in `en`.
 *
 * Each half counts what it compared, so a glob that stops matching fails the test instead of passing it.
 */
import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { leafPathsOf, type Dictionary } from '../../../scripts/audit/unused-locale-keys/scan';

/**
 * Parses one locale file.
 *
 * @param file - repo-relative path
 * @returns the dictionary
 */
const read = (file: string): Dictionary => JSON.parse(readFileSync(file, 'utf8')) as Dictionary;

/** Every folder that holds locale files: the app's own, then one per module. */
const LOCALE_FOLDERS = ['src/locales', ...globSync('src/modules/*/locales')];

/**
 * A folder's `en` and `it` dictionaries, when both exist there.
 *
 * @param folder - a locale folder
 * @returns the two leaf-path lists, or none for a folder that has one language only
 */
const pairOf = (folder: string): { folder: string; en: string[]; it: string[] }[] => {
    const en = path.join(folder, 'en.json');
    const it = path.join(folder, 'it.json');
    return globSync([en]).length > 0 && globSync([it]).length > 0
        ? [{ folder, en: leafPathsOf(read(en)).toSorted(), it: leafPathsOf(read(it)).toSorted() }]
        : [];
};

describe('locale parity', () => {
    const pairs = LOCALE_FOLDERS.flatMap((folder) => pairOf(folder));

    it('compares at least the app dictionary and one module', () => {
        expect(pairs.length).toBeGreaterThanOrEqual(2);
    });

    it.each(pairs.map((pair) => [pair.folder, pair] as const))(
        '%s: en and it have the same keys',
        (_folder, pair) => {
            const onlyEn = pair.en.filter((key) => !pair.it.includes(key));
            const onlyIt = pair.it.filter((key) => !pair.en.includes(key));
            expect({ onlyEn, onlyIt }).toEqual({ onlyEn: [], onlyIt: [] });
        }
    );
});

describe('keys the code reads', () => {
    /**
     * Keys a shared file reads that a module owns, behind a guard that is false when the module is
     * absent (`hasSignUp`). On a tier that has the module they are declared; on one without it the
     * read never runs.
     */
    const OWNED_BY_AN_ABSENT_MODULE = new Set(['navigation.label-signup']);

    /** Every leaf path of every `en` dictionary: the keys that exist. */
    const known = LOCALE_FOLDERS.flatMap((folder) =>
        globSync([path.join(folder, 'en.json')]).flatMap((file) => leafPathsOf(read(file)))
    );

    /** `t('a.b')`, `$t("a.b")`, `tm`, `te` and `rt` with a plain string: no `${`, so no built key. */
    const literalKeys = [
        ...new Set(
            globSync(['src/**/*.vue', 'src/**/*.ts'])
                .filter((file) => !file.endsWith('.generated.ts'))
                .flatMap((file) =>
                    [
                        ...readFileSync(file, 'utf8').matchAll(
                            /(?<![\w.])\$?(?:t|tm|te|rt)\(\s*['"]([a-z][\w-]*(?:\.[\w-]+)+)['"]/g
                        )
                    ].map((match) => match[1])
                )
        )
    ];

    it('finds the keys it is meant to check', () => {
        expect(literalKeys.length).toBeGreaterThan(50);
    });

    it('every one of them is declared in en', () => {
        const missing = literalKeys.filter(
            (key) =>
                !OWNED_BY_AN_ABSENT_MODULE.has(key) &&
                known.every((leaf) => leaf !== key && !leaf.startsWith(`${key}.`))
        );
        expect(missing).toEqual([]);
    });
});
