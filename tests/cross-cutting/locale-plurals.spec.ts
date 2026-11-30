// requires-any-module
/**
 * A message that counts something has a plural form, and its caller says which: "1 order", never
 * "1 orders".
 *
 * - Every locale message holding `{count}` is a vue-i18n plural (`one | many`), in every locale:
 *   English may read the same both ways, Italian rarely does ("1 spedito", "2 spediti").
 * - Every `t()` call that passes `count` also passes the plural number as its third argument.
 *   Without it vue-i18n picks the last form whatever the count, so the message never reads "1 …".
 *
 * Source: Emil Kowalski, `break-ui` (a count of exactly 1), https://github.com/emilkowalski/skills
 * at `64eb3de`. vue-i18n pluralization: https://vue-i18n.intlify.dev/guide/essentials/pluralization
 */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

/** The repo root (tests run from it). */
const ROOT = process.cwd();

/** Every locale JSON of the app, repo-relative. */
const localeFiles = (): string[] =>
    [
        ...['en', 'it'].map((tag) => `src/locales/${tag}.json`),
        ...readdirSync(path.join(ROOT, 'src/modules')).flatMap((name) =>
            ['en', 'it'].map((tag) => `src/modules/${name}/locales/${tag}.json`)
        )
    ].filter((file) => existsSync(path.join(ROOT, file)));

/** Every string of a locale tree, with its dotted key. */
const flatten = (value: unknown, key = ''): [string, string][] => {
    if (typeof value === 'string') return [[key, value]];
    if (typeof value === 'object' && value !== null)
        return Object.entries(value).flatMap(([name, child]) =>
            flatten(child, key ? `${key}.${name}` : name)
        );
    return [];
};

/**
 * The `<file> <key>` of every message that counts without a plural form.
 *
 * @param files - Repo-relative locale files.
 */
const singularCounts = (files: string[]): string[] =>
    files.flatMap((file) =>
        flatten(JSON.parse(readFileSync(path.join(ROOT, file), 'utf8')))
            .filter(([, text]) => text.includes('{count}') && !text.includes('|'))
            .map(([key]) => `${file} ${key}`)
    );

/** Every shipped `.ts` and `.vue` file under `src/`, repo-relative: no test, no generated file. */
const sourceFiles = (directory = 'src'): string[] =>
    readdirSync(path.join(ROOT, directory), { withFileTypes: true }).flatMap((entry) => {
        const file = `${directory}/${entry.name}`;
        if (entry.isDirectory()) return entry.name === 'tests' ? [] : sourceFiles(file);
        return /\.(?:ts|vue)$/.test(entry.name) && !entry.name.includes('.generated.')
            ? [file]
            : [];
    });

/** The closing character of each bracket. */
const CLOSERS: Record<string, string> = { '(': ')', '[': ']', '{': '}' };

/**
 * The top-level arguments of a call, as source text, read from just after its `(`.
 * Strings are skipped whole, so a comma or bracket inside one does not count.
 *
 * @param text - The file's text.
 * @param start - The index just after the call's `(`.
 */
const argumentsAt = (text: string, start: number): string[] => {
    const stack: string[] = [')'];
    const arguments_: string[] = [];
    let from = start;
    for (let index = start; index < text.length; index++) {
        const char = text.charAt(index);
        if (char === "'" || char === '"' || char === '`') {
            index = text.indexOf(char, index + 1);
            while (index > 0 && text.charAt(index - 1) === '\\')
                index = text.indexOf(char, index + 1);
            if (index < 0) break;
        } else if (char in CLOSERS) stack.push(CLOSERS[char] ?? '');
        else if (char === stack.at(-1)) {
            stack.pop();
            if (stack.length === 0) return [...arguments_, text.slice(from, index).trim()];
        } else if (char === ',' && stack.length === 1) {
            arguments_.push(text.slice(from, index).trim());
            from = index + 1;
        }
    }
    return arguments_;
};

/**
 * The `<file>:<line>` of every `t()` call that passes a `count` but no plural number.
 *
 * @param file - The file's repo-relative path.
 * @param text - Its text.
 */
const countsWithoutPlural = (file: string, text: string): string[] =>
    [...text.matchAll(/\bt\(/g)].flatMap((match) => {
        const arguments_ = argumentsAt(text, match.index + match[0].length).filter(Boolean);
        const named = arguments_[1] ?? '';
        const passesCount = named.startsWith('{') && /[{,]\s*count\b/.test(named);
        if (!passesCount || arguments_.length > 2) return [];
        return [`${file}:${text.slice(0, match.index).split('\n').length}`];
    });

describe('locale plurals', () => {
    it('gives every message holding {count} a plural form', () => {
        expect(singularCounts(localeFiles())).toEqual([]);
    });

    it('has every t() call that passes a count pass the plural number too', () => {
        const missing = sourceFiles().flatMap((file) =>
            countsWithoutPlural(file, readFileSync(path.join(ROOT, file), 'utf8'))
        );

        expect(missing).toEqual([]);
    });

    it('reads the real files, so an empty scan cannot pass', () => {
        expect(localeFiles().length).toBeGreaterThan(10);
        expect(sourceFiles().length).toBeGreaterThan(100);
    });

    it('refuses a call that names a count and stops there', () => {
        const call = "t('a.b', {\n    count: items.length\n})";

        expect(countsWithoutPlural('x.vue', `{{ ${call} }}`)).toEqual(['x.vue:1']);
        expect(countsWithoutPlural('x.vue', "t('a.b', { count }, count)")).toEqual([]);
        expect(countsWithoutPlural('x.vue', "t('a.b', { total: 2, label: 'a, b' })")).toEqual([]);
        expect(countsWithoutPlural('x.vue', 't(`a.${kind}`, { count: n }, n)')).toEqual([]);
    });
});
