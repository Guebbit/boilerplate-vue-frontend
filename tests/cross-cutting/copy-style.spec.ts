// requires-any-module
/**
 * The house style of the interface copy, read from every locale file: how an ellipsis, a quote and
 * a loading label are written, and which words the copy avoids.
 *
 * - `…`, not `...` (WIG:64; Polaris grammar and mechanics; Mozilla fluent-lint TE05).
 * - No typographic quotes `’ ‘ “ ” « »`: straight `'` and `"` are the house style, in both locales.
 *   The one typographic mark is `…`. There is no non-breaking-space rule: CLDR unit patterns and
 *   `Intl` use a plain space.
 * - A loading label ends with `…` (WIG:67); a key that holds an input placeholder contains one
 *   (WIG:47).
 * - The words in `shared/rules/copy-terms.yaml` (device-agnostic verbs, the glossary's names).
 *
 * Today's hits sit in the reasoned lists below, one per rule, and each list has a case that every
 * entry still hits, so a fixed string must leave its list. The style it follows:
 * `docs/understand/content-style.md`.
 *
 * @see docs/understand/content-style.md
 */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { COPY_TERMS } from '../support/copy-terms.generated';

/** The repo root (tests run from it). */
const ROOT = process.cwd();

/** One rule a string can break. */
type Rule = 'three-dots' | 'typographic-mark' | 'loading-label' | 'placeholder' | 'banned-term';

/** A string that breaks a rule: the rule, the file, and the dotted key inside it. */
interface Violation {
    rule: Rule;
    file: string;
    key: string;
    text: string;
    /** The banned word, for `banned-term`. */
    term?: string;
}

/** Every string of a locale tree, with its dotted key (`a.b[0]` for an array item). */
const flatten = (value: unknown, key = ''): [string, string][] => {
    if (typeof value === 'string') return [[key, value]];
    if (Array.isArray(value))
        return value.flatMap((item, index) => flatten(item, `${key}[${index}]`));
    if (typeof value === 'object' && value !== null)
        return Object.entries(value).flatMap(([name, child]) =>
            flatten(child, key ? `${key}.${name}` : name)
        );
    return [];
};

/** The last dotted segment of a key, without an array index. */
const lastSegment = (key: string): string =>
    key
        .replace(/\[\d+\]$/, '')
        .split('.')
        .at(-1) ?? '';

/** Whether a key names a loading label: `loading`, `loading-state`, `…-loading`, `…-progress`. */
const isLoadingKey = (key: string): boolean =>
    /(?:^|-)loading(?:-state)?$/.test(lastSegment(key)) || lastSegment(key).endsWith('-progress');

/** Whether a key holds the text of an input placeholder. */
const isPlaceholderKey = (key: string): boolean =>
    lastSegment(key) === 'placeholder' || lastSegment(key).endsWith('-placeholder');

/** Whether a string holds a `{placeholder}` argument. */
const hasArgument = (text: string): boolean => /\{[\w.]+\}/.test(text);

/**
 * Every rule broken in one locale file.
 *
 * @param file - The file's repo-relative path; its `en`/`it` name picks the banned terms.
 * @param tree - The parsed JSON.
 * @returns One violation per broken rule per string.
 */
const violationsIn = (file: string, tree: unknown): Violation[] => {
    const locale = path.basename(file, '.json');
    const terms: Record<string, string> = COPY_TERMS[locale as keyof typeof COPY_TERMS] ?? {};
    return flatten(tree).flatMap(([key, text]): Violation[] => {
        const found: Violation[] = [];
        const add = (rule: Rule, term?: string) =>
            found.push({ rule, file, key, text, ...(term ? { term } : {}) });
        if (text.includes('...')) add('three-dots');
        if (/[’‘“”«»]/.test(text)) add('typographic-mark');
        if (isLoadingKey(key) && !(hasArgument(text) ? text.includes('…') : text.endsWith('…')))
            add('loading-label');
        if (isPlaceholderKey(key) && !text.includes('…')) add('placeholder');
        for (const term of Object.keys(terms))
            if (new RegExp(String.raw`\b${term}\b`, 'i').test(text)) add('banned-term', term);
        return found;
    });
};

/** Every locale JSON of the app, repo-relative. */
const localeFiles = (): string[] =>
    [
        ...['en', 'it'].map((tag) => `src/locales/${tag}.json`),
        ...readdirSync(path.join(ROOT, 'src/modules')).flatMap((name) =>
            ['en', 'it'].map((tag) => `src/modules/${name}/locales/${tag}.json`)
        )
    ].filter((file) => existsSync(path.join(ROOT, file)));

/** What `violationsIn` found in the real files. */
const real = localeFiles().flatMap((file) =>
    violationsIn(file, JSON.parse(readFileSync(path.join(ROOT, file), 'utf8')))
);

/** A violation's id: `<rule> <file> <key>`, plus the term for a banned word. */
const idOf = (violation: Violation): string =>
    [violation.rule, violation.file, violation.key, violation.term].filter(Boolean).join(' ');

/**
 * Today's hits, by rule: each rule's reason, and the `[file, key]` of every string that hits.
 * A list shrinks as the strings are fixed; a hit that is not here fails, and so does an entry that
 * no longer hits.
 */
const KNOWN: Record<Rule, { why: string; hits: [string, string, string?][] }> = {
    'three-dots': {
        why: 'The six loading labels, which are also on the loading-label list; fixed with them.',
        hits: [
            ['src/locales/en.json', 'generic.loading-state'],
            ['src/locales/it.json', 'generic.loading-state'],
            ['src/modules/orders/locales/en.json', 'order-target-page.loading'],
            ['src/modules/orders/locales/en.json', 'order-timeline.loading'],
            ['src/modules/orders/locales/it.json', 'order-target-page.loading'],
            ['src/modules/orders/locales/it.json', 'order-timeline.loading']
        ]
    },
    'typographic-mark': {
        why: 'Curly apostrophes and quotes written before the straight-marks rule; the fix pass straightens them.',
        hits: [
            ['src/locales/en.json', 'browser-storage.setter.backend'],
            ['src/locales/en.json', 'browser-storage.setter.frontend'],
            ['src/locales/en.json', 'browser-storage.rows.session.lifetime'],
            ['src/locales/en.json', 'browser-storage.rows.session.lifetimeStaff'],
            ['src/locales/en.json', 'browser-storage.rows.rememberMe.purpose'],
            ['src/locales/en.json', 'browser-storage.rows.umamiDisabled.purpose'],
            ['src/modules/shop/locales/it.json', 'shop-landing.featured-product-3-description'],
            ['src/locales/it.json', 'api-errors.unauthorized'],
            ['src/locales/it.json', 'browser-storage.rows.session.lifetime'],
            ['src/locales/it.json', 'browser-storage.rows.session.lifetimeStaff'],
            ['src/locales/it.json', 'browser-storage.rows.rememberMe.purpose'],
            ['src/locales/it.json', 'browser-storage.rows.umamiDisabled.purpose'],
            ['src/modules/locales/locales/en.json', 'locales-list-page.app-backend-hint'],
            ['src/modules/locales/locales/en.json', 'locales-list-page.app-frontend-hint'],
            ['src/modules/locales/locales/en.json', 'locales-dictionary-page.intro'],
            [
                'src/modules/locales/locales/en.json',
                'locales-dictionary-page.cell-baseline-frontend'
            ],
            [
                'src/modules/locales/locales/en.json',
                'locales-dictionary-page.cell-baseline-backend'
            ],
            ['src/modules/locales/locales/it.json', 'locales-list-page.intro'],
            ['src/modules/locales/locales/it.json', 'locales-list-page.app-backend-hint'],
            ['src/modules/locales/locales/it.json', 'locales-dictionary-page.intro'],
            [
                'src/modules/locales/locales/it.json',
                'locales-dictionary-page.cell-baseline-backend'
            ],
            ['src/modules/returns/locales/it.json', 'return-staff-actions.hint-message'],
            ['src/modules/returns/locales/it.json', 'return-staff-actions.error-message-required']
        ]
    },
    'loading-label': {
        why: 'Four labels end in three dots (fixed with the three-dots list). `kpi-status-loading` is a status word and `line-progress` a count of shipped lines: neither is a message about work in flight.',
        hits: [
            ['src/locales/en.json', 'generic.loading-state'],
            ['src/locales/it.json', 'generic.loading-state'],
            ['src/modules/orders/locales/en.json', 'order-target-page.loading'],
            ['src/modules/orders/locales/en.json', 'order-timeline.loading'],
            ['src/modules/orders/locales/it.json', 'order-target-page.loading'],
            ['src/modules/orders/locales/it.json', 'order-timeline.loading'],
            ['src/modules/observability/locales/en.json', 'admin-page.kpi-status-loading'],
            ['src/modules/observability/locales/it.json', 'admin-page.kpi-status-loading'],
            ['src/modules/delivery/locales/en.json', 'fulfillment-order-card.line-progress'],
            ['src/modules/delivery/locales/it.json', 'fulfillment-order-card.line-progress']
        ]
    },
    placeholder: { why: 'No key holds an input placeholder today.', hits: [] },
    'banned-term': {
        why: 'Written before the list: `click` as a noun or verb in the demo About page, `log in` twice, `basket` once.',
        hits: [
            ['src/locales/en.json', 'static-pages.about.intro[2]', 'click'],
            ['src/locales/en.json', 'static-pages.about.features.wishlist.text', 'click'],
            ['src/locales/en.json', 'static-pages.about.features.theme.text', 'click'],
            ['src/modules/account/locales/en.json', 'two-factor-challenge-page.expired', 'log in'],
            [
                'src/modules/account/locales/en.json',
                'password-reset-confirm-page.success',
                'log in'
            ],
            ['src/modules/cart/locales/en.json', 'cart-page.error-shipping-method-weight', 'basket']
        ]
    }
};

/** {@link KNOWN} flattened to the same ids. */
const knownIds = new Set(
    Object.entries(KNOWN).flatMap(([rule, { hits }]) =>
        hits
            // A build without the module folder (the core tier) has nothing to hit; root `src/locales/*` always stays.
            .filter(
                ([file]) =>
                    !file.startsWith('src/modules/') ||
                    existsSync(path.join(ROOT, file.split('/').slice(0, 3).join('/')))
            )
            .map(([file, key, term]) => [rule, file, key, term].filter(Boolean).join(' '))
    )
);

/** The rules one planted string breaks, in a file of locale `en`. */
const rulesOf = (tree: unknown, file = 'x/en.json') =>
    violationsIn(file, tree).map((violation) => violation.rule);

describe('copy-style: the rules fire on a planted string', () => {
    it('refuses three dots where an ellipsis belongs', () => {
        expect(rulesOf({ a: 'Wait...' })).toEqual(['three-dots']);
        expect(rulesOf({ a: 'Wait…' })).toEqual([]);
    });

    it.each(['’', '‘', '“', '”', '«', '»'])('refuses the typographic mark %s', (mark) => {
        expect(rulesOf({ a: `say ${mark}x` })).toEqual(['typographic-mark']);
    });

    it('takes the straight marks', () => {
        expect(rulesOf({ a: 'say "x" and l\'utente' })).toEqual([]);
    });

    it('wants a loading label to end with an ellipsis, and a placeholder text to hold one', () => {
        expect(rulesOf({ page: { loading: 'Loading' } })).toEqual(['loading-label']);
        expect(rulesOf({ page: { 'loading-state': 'Loading…' } })).toEqual([]);
        expect(rulesOf({ page: { 'upload-progress': 'Uploading {percent}%' } })).toEqual([
            'loading-label'
        ]);
        expect(rulesOf({ page: { 'upload-progress': 'Uploading… {percent}%' } })).toEqual([]);
        expect(rulesOf({ page: { 'search-placeholder': 'Search' } })).toEqual(['placeholder']);
        expect(rulesOf({ page: { 'search-placeholder': 'Search…' } })).toEqual([]);
        expect(rulesOf({ page: { title: 'Loading' } })).toEqual([]);
    });

    it('refuses a banned word of its own locale, whole word and any case', () => {
        expect(rulesOf({ a: 'Click here' })).toEqual(['banned-term']);
        expect(rulesOf({ a: 'Your basket' })).toEqual(['banned-term']);
        expect(rulesOf({ a: 'Please log in' })).toEqual(['banned-term']);
        expect(rulesOf({ a: 'Clicca qui' }, 'x/it.json')).toEqual(['banned-term']);
        expect(rulesOf({ a: 'Clicca qui' })).toEqual([]);
        expect(rulesOf({ a: 'Clicks and clicking' })).toEqual([]);
    });
});

describe('copy-style: the locale files', () => {
    it('reads the files, so an empty scan cannot pass', () => {
        expect(localeFiles()).toContain('src/locales/en.json');
        expect(localeFiles().some((file) => file.startsWith('src/modules/'))).toBe(true);
        expect(real.length).toBeGreaterThan(0);
    });

    it('has no hit beyond the reasoned list', () => {
        const unlisted = real.map((violation) => idOf(violation)).filter((id) => !knownIds.has(id));

        expect(unlisted).toEqual([]);
    });

    it('lists only strings that still hit', () => {
        const found = new Set(real.map((violation) => idOf(violation)));
        const fixed = [...knownIds].filter((id) => !found.has(id));

        expect(fixed).toEqual([]);
    });
});
