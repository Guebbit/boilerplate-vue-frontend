/**
 * @module
 * The Zod schema of every frontend-owned rules file under `shared/rules/`, and what each one
 * generates. One entry per file: adding a rule is one schema and one row in {@link SHARED_RULES}.
 * `generate-shared-rules.ts` also exports each schema as JSON Schema, so another frontend can
 * validate the same files without Zod.
 *
 * @see docs/understand/shared-rules.md
 */
import { z } from 'zod';
import { buildBrowserStorage, STORAGE_GROUPS } from './browser-storage';
import type { GenerateSpec } from './generate-spec';

/** A map key that is also an identifier: camelCase, because it doubles as a translation key. */
const camelId = z.string().regex(/^[a-z][\dA-Za-z]*$/);

/** Where a stored item lives in the browser. */
const storageKind = z.enum(['cookie', 'localStorage', 'sessionStorage']);

/**
 * Shape of `shared/rules/browser-storage.yaml` and of each module's own `browser-storage.yaml`: the
 * rows the frontend (or a library it loads) writes. The shared file keeps the shell's rows; a module
 * declares the rows it sets.
 */
export const browserStorageSchema = z.strictObject({
    /** The rows the frontend or a library it loads writes, by id. */
    items: z.record(
        camelId,
        z.strictObject({
            /** The name the browser stores it under; a prefix when the code appends to it. */
            name: z.string().min(1),
            /** Who writes it. */
            setter: z.enum(['frontend', 'library']),
            /** Where it lives. */
            kind: storageKind,
            /**
             * `necessary` is the ePrivacy Art. 5(3) exemption; `consent` exists only after consent.
             *
             * @see docs/understand/browser-storage.md#the-legal-points
             */
            necessity: z.enum(['necessary', 'consent']),
            /** The privacy table's group the row is listed under, within it in file order. */
            group: z.enum(STORAGE_GROUPS),
            /** The feature that has to be configured for the row to exist; absent means always. */
            when: z.enum(['analytics', 'faro']).optional()
        })
    )
});

/** Parsed `browser-storage.yaml`. */
export type BrowserStorageRules = z.infer<typeof browserStorageSchema>;

/**
 * The slice of the backend's synced `contracts/cookies.yaml` this repo reads. Loose on purpose:
 * the backend owns the rest of the row (purpose, secret, lifetime), and a new field there must
 * not break this build. `necessity` is a literal: the frontend's table has no word for
 * the backend's `preference`, and a build that fails is the way to find out.
 */
export const syncedCookiesSchema = z.strictObject({
    /** Rows by id. */
    cookies: z.record(
        camelId,
        z.looseObject({
            name: z.string().min(1),
            setter: z.literal('backend'),
            kind: z.literal('cookie'),
            necessity: z.literal('necessary')
        })
    )
});

/** Parsed `contracts/cookies.yaml`, the slice this repo reads. */
export type SyncedCookies = z.infer<typeof syncedCookiesSchema>;

/** Shape of `shared/rules/static-pages.yaml` and of each module's own `static-pages.yaml`. */
export const staticPagesSchema = z.strictObject({
    /** The prose pages, in link order. */
    pages: z
        .array(z.string().regex(/^[a-z]+$/))
        .min(1)
        .refine((pages) => new Set(pages).size === pages.length, {
            message: 'a page is listed twice'
        })
});

/**
 * The prose pages of the shell plus those each module declares in its own `static-pages.yaml`
 * (same shape as the shared file), in link order: the shell's, then the modules' by folder name.
 *
 * @param load - reads one YAML by repo-relative path
 * @param modulesWith - the module folders that carry the fragment
 * @returns the merged page list, in the shape of the shared file
 * @throws {Error} when a page is declared twice, whichever sources declare it
 */
export const buildStaticPages = (
    load: LoadRules,
    modulesWith: ModulesWith
): z.infer<typeof staticPagesSchema> => {
    const pages = [
        ...load('shared/rules/static-pages.yaml', staticPagesSchema).pages,
        ...modulesWith('static-pages.yaml').flatMap(
            (module) => load(`src/modules/${module}/static-pages.yaml`, staticPagesSchema).pages
        )
    ];
    const twice = pages.find((page, at) => pages.indexOf(page) !== at);
    if (twice) throw new Error(`static-pages: ${twice} is declared twice`);
    return { pages };
};

/** A word as copy writes it: lower case, single spaces, no punctuation. */
const copyWord = z.string().regex(/^[a-z]+(?: [a-z]+)*$/);

/** Shape of `shared/rules/copy-terms.yaml`: per locale, a word the copy avoids and the one it uses. */
export const copyTermsSchema = z.strictObject({
    /** Locale tag (`en`, `it`) to its avoided-word map. */
    terms: z.record(
        z.string().regex(/^[a-z]{2}$/),
        z
            .record(copyWord, copyWord)
            .refine((terms) => Object.keys(terms).length > 0, { message: 'a locale lists no term' })
            .refine((terms) => Object.entries(terms).every(([banned, used]) => banned !== used), {
                message: 'a term is replaced by itself'
            })
    )
});

/** Reads and validates one YAML file by repo-relative path. */
export type LoadRules = <T extends z.ZodType>(relative: string, schema: T) => z.infer<T>;

/** The module folders that carry a given file, alphabetically. */
export type ModulesWith = (file: string) => string[];

/**
 * The copy terms of the shared file plus those each module declares in its own `copy-terms.yaml`
 * (same shape as the shared file), per locale: the shared terms first, then the modules' by folder name.
 *
 * @param load - reads one YAML by repo-relative path
 * @param modulesWith - the module folders that carry the fragment
 * @returns the merged terms, in the shape of the shared file
 * @throws {Error} when a word is declared twice in one locale, whichever sources declare it
 */
export const buildCopyTerms = (
    load: LoadRules,
    modulesWith: ModulesWith
): z.infer<typeof copyTermsSchema> => {
    const sources = [
        load('shared/rules/copy-terms.yaml', copyTermsSchema),
        ...modulesWith('copy-terms.yaml').map((module) =>
            load(`src/modules/${module}/copy-terms.yaml`, copyTermsSchema)
        )
    ];
    const declared = sources.flatMap((source) =>
        Object.entries(source.terms).flatMap(([locale, words]) =>
            Object.entries(words).map(([word, used]) => ({ locale, word, used }))
        )
    );
    const terms: Record<string, Record<string, string>> = {};
    for (const { locale, word, used } of declared) {
        const merged = (terms[locale] ??= {});
        if (Object.hasOwn(merged, word))
            throw new Error(`copy-terms: ${locale} "${word}" is declared twice`);
        merged[word] = used;
    }
    return { terms };
};

/** One rules file: where it is, how it is checked, what it writes. */
export interface SharedRule {
    /** Repo-relative path of the frontend-owned YAML. */
    source: string;
    /** Checks that YAML; also exported as `shared/rules/schemas/<name>.generated.schema.json`. */
    schema: z.ZodType;
    /**
     * Cuts the generated constants' document from more than the YAML: it reads the backend files
     * `sync:frontend` copies in. Absent when the YAML stands alone.
     */
    derive?: (load: LoadRules, modulesWith: ModulesWith) => unknown;
    /** Every repo-relative file the generated file is built from, named in its header. */
    inputs: readonly string[];
    /** What the generated file writes. */
    generate: GenerateSpec;
}

/** Every frontend-owned rules file, by name (the YAML's file name without its extension). */
export const SHARED_RULES = {
    'browser-storage': {
        source: 'shared/rules/browser-storage.yaml',
        schema: browserStorageSchema,
        inputs: [
            'shared/rules/browser-storage.yaml',
            'src/modules/<module>/browser-storage.yaml',
            'contracts/cookies.yaml'
        ],
        derive: (load, modulesWith) =>
            buildBrowserStorage(
                load('shared/rules/browser-storage.yaml', browserStorageSchema),
                Object.fromEntries(
                    modulesWith('browser-storage.yaml').map((module) => [
                        module,
                        load(`src/modules/${module}/browser-storage.yaml`, browserStorageSchema)
                    ])
                ),
                load('contracts/cookies.yaml', syncedCookiesSchema)
            ),
        generate: {
            out: 'src/infrastructure/browser-storage.generated.ts',
            exports: [
                {
                    exportName: 'BROWSER_STORAGE_DATA',
                    shape: 'verbatim',
                    field: 'items',
                    description:
                        'Every item the browser holds for this app, backend cookies and own rows merged, in display order.'
                },
                {
                    exportName: 'BROWSER_STORAGE_NAMES',
                    shape: 'verbatim',
                    field: 'names',
                    description: 'The name each item is stored under, by id.'
                }
            ]
        }
    },
    'static-pages': {
        source: 'shared/rules/static-pages.yaml',
        inputs: ['shared/rules/static-pages.yaml', 'src/modules/<module>/static-pages.yaml'],
        schema: staticPagesSchema,
        derive: buildStaticPages,
        generate: {
            out: 'src/infrastructure/static-pages.generated.ts',
            exports: [
                {
                    exportName: 'STATIC_PAGE_NAMES',
                    shape: 'verbatim',
                    field: 'pages',
                    description: "The site's prose pages, in the order they are linked everywhere."
                }
            ]
        }
    },
    'copy-terms': {
        source: 'shared/rules/copy-terms.yaml',
        inputs: ['shared/rules/copy-terms.yaml', 'src/modules/<module>/copy-terms.yaml'],
        schema: copyTermsSchema,
        derive: buildCopyTerms,
        generate: {
            out: 'tests/support/copy-terms.generated.ts',
            exports: [
                {
                    exportName: 'COPY_TERMS',
                    shape: 'verbatim',
                    field: 'terms',
                    description:
                        'The words the interface copy avoids, by locale, each with the word it uses instead.'
                }
            ]
        }
    }
} as const satisfies Record<string, SharedRule>;
