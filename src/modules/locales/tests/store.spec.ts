/**
 * @module
 * Store tests driven by mocking `orvalMutator` and asserting on the URLs it was called with, per
 * canned `responses` keyed by `METHOD path` — same transport-mock pattern as the inventory spec.
 *
 * Worth pinning: a language is one shape everywhere, so a write folds its answer into the list
 * without refetching the manifest, and entry writes keep
 * the toolkit's search cache honest — create resets it, edit patches the record in place.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useLocalesStore } from '../store.ts';
import { orvalMutator } from '@/infrastructure/http';
import type { AxiosResponse } from 'axios';
import { clearEtags, knownEtag, onEtagResponse } from '@/infrastructure/http/etag.ts';
import { asStub } from '../../../../tests/support/stub.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import {
    contractRequest,
    parseOrvalFixture
} from '../../../../tests/support/unit/orval-fixture-schema.ts';

import * as schemas from '@api/schemas';
import type { Problem } from '@types';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { ERROR_CODES } from '@api/error-codes';

wireModulesIntoCore();

/**
 * A language as every endpoint answers it: the list, the read and every write share one shape.
 */
const LANGUAGE = {
    id: 'language-es',
    tag: 'es',
    baseLanguage: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    direction: 'ltr',
    active: true,
    apps: ['demo-fe'],
    source: 'dynamic',
    entryCount: 2,
    revision: 3,
    actions: { update: true, activate: false, deactivate: true, delete: false }
};

/**
 * A stored entry row, as the entries endpoints answer with it.
 */
const ENTRY = {
    id: 'locale-entry-1',
    locale: 'es',
    app: 'demo-fe',
    key: 'generic.search',
    value: 'Buscar',
    etag: '"0."'
};

/**
 * The canned response for each `METHOD path` the mocked `orvalMutator` is called with, reset per test.
 */
let responses: Record<string, unknown>;

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) => {
        const key = `${config.method?.toUpperCase()} ${config.url}`;
        return Promise.resolve(parseOrvalFixture(config.method, config.url, responses[key]));
    })
}));

/**
 * The `METHOD path` of every call the mocked `orvalMutator` received so far, in order.
 */
const requestedUrls = () =>
    vi
        .mocked(orvalMutator)
        .mock.calls.map(
            (call) =>
                `${(call[0] as { method: string }).method} ${(call[0] as { url: string }).url}`
        );

beforeEach(() => {
    setActivePinia(createPinia());
    /**
     * `reset`, not `clear`: the paging test swaps the implementation, and a reset puts the
     * table-driven one back for whatever runs after it.
     */
    vi.resetAllMocks();
    responses = {
        'GET /locales': { locales: [LANGUAGE], default: 'en', fallback: 'en' },
        'GET /locales/es': LANGUAGE,
        'POST /locales': LANGUAGE,
        'PATCH /locales/es': LANGUAGE,
        'GET /locales/apps': {
            apps: [
                { id: 'demo-be', label: 'API', kind: 'backend' },
                { id: 'demo-fe', label: 'Frontend', kind: 'frontend' }
            ]
        },
        // Bodyless per the real contract — no `data` at all — unlike the write endpoints above.
        'DELETE /locales/es': undefined,
        'POST /locales/es/apps/demo-fe/entries': ENTRY,
        'PATCH /locales/es/apps/demo-be/entries': {
            created: 0,
            updated: 1,
            removed: 0,
            revision: 4
        },
        'PUT /locales/es/apps/demo-fe/entries/locale-entry-1': {
            ...ENTRY,
            value: 'Cercar'
        },
        'DELETE /locales/es/apps/demo-fe/entries/locale-entry-1': undefined,
        'PATCH /locales/es/apps/demo-fe/entries': {
            created: 2,
            updated: 1,
            removed: 0,
            revision: 4
        },
        'PUT /locales/es/apps/demo-fe/entries': {
            created: 2,
            updated: 1,
            removed: 5,
            revision: 4
        }
    };
});

describe('fetchLanguages', () => {
    it('replaces the manifest with what the API answered, defaults included', () => {
        const store = useLocalesStore();
        return store.fetchLanguages().then(() => {
            expect(store.capabilities.map(({ tag }) => tag)).toEqual(['es']);
            expect(store.defaultLocale).toBe('en');
            expect(store.fallbackLocale).toBe('en');
        });
    });
});

describe('fetchLanguage', () => {
    it('reads one language and folds it into the list, without the manifest', () => {
        const store = useLocalesStore();
        return store.fetchLanguage('es').then(() => {
            expect(store.capabilities.map(({ tag }) => tag)).toEqual(['es']);
            expect(requestedUrls()).toEqual(['GET /locales/es']);
        });
    });
});

describe('language writes', () => {
    it('creates, and adds the answer to the list with no refetch', () => {
        const store = useLocalesStore();
        return store
            .createLanguage({ tag: 'es', name: 'Spanish', nativeName: 'Español' })
            .then((language) => {
                expect(language).toEqual(LANGUAGE);
                expect(store.capabilities).toEqual([LANGUAGE]);
                expect(requestedUrls()).toEqual(['POST /locales']);
            });
    });

    it('edits without ever sending the tag in the body — it is not editable', () => {
        const store = useLocalesStore();
        return store.editLanguage('es', { name: 'Castilian' }).then(() => {
            const call = vi.mocked(orvalMutator).mock.calls[0][0] as { data?: unknown };
            expect(contractRequest(schemas.UpdateLocaleBody, call.data)).toEqual({
                name: 'Castilian'
            });
            expect(requestedUrls()).toEqual(['PATCH /locales/es']);
        });
    });

    it('replaces the row of the same tag rather than adding a second', () => {
        const store = useLocalesStore();
        return store
            .fetchLanguages()
            .then(() => store.editLanguage('es', { name: 'Spanish' }))
            .then(() => {
                expect(store.capabilities).toHaveLength(1);
            });
    });

    it('removes, and drops the language from the list so the board never shows it', () => {
        const store = useLocalesStore();
        return store
            .fetchLanguages()
            .then(() => store.removeLanguage('es'))
            .then(() => {
                expect(store.capabilities).toEqual([]);
                expect(requestedUrls()).toEqual(['GET /locales', 'DELETE /locales/es']);
            });
    });
});

describe('entry writes', () => {
    it('adds an entry against the language named in the call', () => {
        const store = useLocalesStore();
        return store
            .addEntry('es', 'demo-fe', { key: 'generic.search', value: 'Buscar' })
            .then((entry) => {
                expect(entry).toEqual(ENTRY);
                expect(requestedUrls()).toEqual([
                    'POST /locales/es/apps/demo-fe/entries',
                    'GET /locales/es'
                ]);
                // The language that read answered: its count and revision moved with the write.
                expect(store.capabilities).toEqual([LANGUAGE]);
            });
    });

    it('edits only the value — the key is identity and stays out of the body', () => {
        const store = useLocalesStore();
        return store
            .editEntry('es', 'demo-fe', 'locale-entry-1', 'Cercar', '"0."')
            .then((entry) => {
                const call = vi.mocked(orvalMutator).mock.calls[0][0] as { data?: unknown };
                expect(contractRequest(schemas.ReplaceLocaleEntryBody, call.data)).toEqual({
                    value: 'Cercar'
                });
                expect(entry?.value).toBe('Cercar');
            });
    });

    it('sends the tag of the entry the person was shown as If-Match', () => {
        const store = useLocalesStore();
        return store.editEntry('es', 'demo-fe', 'locale-entry-1', 'Cercar', '"3."').then(() => {
            expect(vi.mocked(orvalMutator).mock.calls[0][1]).toEqual({
                headers: { 'If-Match': '"3."' }
            });
        });
    });

    it('reads one word again, and answers it', () => {
        responses['GET /locales/es/apps/demo-fe/entries/locale-entry-1'] = ENTRY;
        return useLocalesStore()
            .fetchEntry('es', 'demo-fe', 'locale-entry-1')
            .then((entry) => {
                expect(entry).toEqual(ENTRY);
                expect(requestedUrls()).toEqual([
                    'GET /locales/es/apps/demo-fe/entries/locale-entry-1'
                ]);
            });
    });

    it('routes a merge to PATCH and answers the counted result', () => {
        const store = useLocalesStore();
        return store
            .importEntries('es', 'merge', 'demo-fe', [{ key: 'a', value: 'b' }])
            .then((result) => {
                expect(requestedUrls()).toEqual(['PATCH /locales/es/apps/demo-fe/entries']);
                expect(result?.removed).toBe(0);
            });
    });

    it('routes a replace to PUT — the method carries the deleting semantics', () => {
        const store = useLocalesStore();
        return store
            .importEntries('es', 'replace', 'demo-fe', [{ key: 'a', value: 'b' }])
            .then((result) => {
                expect(requestedUrls()).toEqual(['PUT /locales/es/apps/demo-fe/entries']);
                expect(result?.removed).toBe(5);
            });
    });

    it('names the app in the path, once for the whole batch — the body is only the key-to-text map', () => {
        const store = useLocalesStore();
        return store
            .importEntries('es', 'merge', 'demo-be', [{ key: 'a', value: 'b' }])
            .then(() => {
                const call = vi.mocked(orvalMutator).mock.calls[0][0] as {
                    url?: string;
                    data?: unknown;
                };
                expect(call.url).toBe('/locales/es/apps/demo-be/entries');
                expect(contractRequest(schemas.UpdateLocaleEntriesBody, call.data)).toEqual({
                    entries: { a: 'b' }
                });
            });
    });
});

/** Holds `tag` for the all-apps list of Spanish, as a read of it would. */
const readAllAppsList = (tag: string) =>
    onEtagResponse(
        asStub<AxiosResponse>({
            config: { method: 'get', url: '/locales/es/entries' },
            headers: { etag: tag }
        })
    );

describe('importEntries and If-Match', () => {
    beforeEach(() => clearEtags());

    it.each(['merge', 'replace'] as const)(
        'sends no If-Match on a %s import, even with a tag held',
        (mode) => {
            readAllAppsList('"4.abc"');
            return useLocalesStore()
                .importEntries('es', mode, 'demo-fe', [{ key: 'a', value: 'b' }])
                .then(() => {
                    const call = vi.mocked(orvalMutator).mock.calls[0][1] as
                        { headers?: Record<string, string> } | undefined;
                    expect(call?.headers?.['If-Match']).toBeUndefined();
                });
        }
    );

    it('drops the tag the transport holds for the target app, so it cannot re-add one', () => {
        onEtagResponse(
            asStub<AxiosResponse>({
                config: { method: 'get', url: '/locales/es/apps/demo-fe/entries' },
                headers: { etag: '"9.app"' }
            })
        );
        return useLocalesStore()
            .importEntries('es', 'merge', 'demo-fe', [{ key: 'a', value: 'b' }])
            .then(() => {
                expect(knownEtag('/locales/es/apps/demo-fe/entries')).toBeUndefined();
            });
    });

    it('still resolves with the entry when the refresh read answers 500', () => {
        vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) => {
            const key = `${config.method?.toUpperCase()} ${config.url}`;
            return key === 'GET /locales/es'
                ? Promise.reject(new Error('500'))
                : Promise.resolve(
                      parseOrvalFixture(config.method, config.url, responses[key]) as never
                  );
        });
        const store = useLocalesStore();
        return store
            .addEntry('es', 'demo-fe', { key: 'a.b', value: 'c' })
            .then((added) => {
                expect(added).toEqual(ENTRY);
                return store.editEntry('es', 'demo-fe', ENTRY.id, 'Cercar', ENTRY.etag);
            })
            .then((edited) => {
                expect(edited?.value).toBe('Cercar');
            });
    });

    it('sends no refresh read when the write itself failed', () => {
        vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) =>
            config.method?.toUpperCase() === 'POST'
                ? Promise.reject(new Error('409'))
                : Promise.resolve(
                      parseOrvalFixture(
                          config.method,
                          config.url,
                          responses['GET /locales/es']
                      ) as never
                  )
        );
        return useLocalesStore()
            .addEntry('es', 'demo-fe', { key: 'a.b', value: 'c' })
            .then(
                () => expect.unreachable('the write should have rejected'),
                () => expect(requestedUrls()).toEqual(['POST /locales/es/apps/demo-fe/entries'])
            );
    });

    it('goes out unconditionally when no list was read', () =>
        useLocalesStore()
            .importEntries('es', 'replace', 'demo-fe', [{ key: 'a', value: 'b' }])
            .then(() => {
                expect(vi.mocked(orvalMutator).mock.calls[0][1]).toBeUndefined();
            }));
});

describe('fetchAllEntries', () => {
    it('pages to completion rather than trusting one response to be everything', () => {
        const pageOne = {
            items: [ENTRY],
            meta: { page: 1, pageSize: 100, totalItems: 2, totalPages: 2 }
        };
        const pageTwo = {
            items: [{ ...ENTRY, id: 'locale-entry-2', key: 'generic.cancel' }],
            meta: { page: 2, pageSize: 100, totalItems: 2, totalPages: 2 }
        };
        let served = 0;
        responses['GET /locales/es/entries'] = undefined;
        vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) =>
            Promise.resolve(
                parseOrvalFixture(
                    config.method,
                    config.url,
                    served++ === 0 ? pageOne : pageTwo
                ) as never
            )
        );
        const store = useLocalesStore();
        return store.fetchAllEntries('es').then((entries) => {
            expect(entries?.map(({ key }) => key)).toEqual(['generic.search', 'generic.cancel']);
        });
    });
});

describe('entry search and removal', () => {
    it('searches the language the filters name, through the toolkit search cache', () => {
        const store = useLocalesStore();
        responses['GET /locales/es/apps/demo-fe/entries'] = {
            items: [ENTRY],
            meta: { totalItems: 1, totalPages: 1 }
        };
        store.filters = { tag: 'es', text: 'bus', app: 'demo-fe' };
        return store
            .watchSearchEntries()
            .search()
            .then(() => {
                expect(requestedUrls()).toEqual(['GET /locales/es/apps/demo-fe/entries']);
            });
    });

    it('searches every app through the all-apps route when no app is picked', () => {
        const store = useLocalesStore();
        responses['GET /locales/es/entries'] = {
            items: [ENTRY],
            meta: { totalItems: 1, totalPages: 1 }
        };
        store.filters = { tag: 'es', text: 'bus' };
        return store
            .watchSearchEntries()
            .search()
            .then(() => {
                expect(requestedUrls()).toEqual(['GET /locales/es/entries']);
            });
    });

    it("searches with an empty tag when the filters name none — the `?? ''` arm", () => {
        const store = useLocalesStore();
        responses['GET /locales//entries'] = {
            items: [],
            meta: { totalItems: 0, totalPages: 0 }
        };
        store.filters = { text: 'bus' };
        return store
            .watchSearchEntries()
            .search()
            .then(() => {
                expect(requestedUrls()).toContain('GET /locales//entries');
            });
    });

    it('removes an entry against the row named in the call', () => {
        const store = useLocalesStore();
        return store.removeEntry('es', 'demo-fe', ENTRY.id).then(() => {
            expect(requestedUrls()).toContain(
                'DELETE /locales/es/apps/demo-fe/entries/locale-entry-1'
            );
        });
    });
});

describe('fetchApiDictionary', () => {
    it('flattens the deployed tree into dotted keys, the shape the board cells read', () => {
        responses['GET /locales/es/dictionary'] = {
            locale: 'es',
            messages: { generic: { search: 'Buscar', list: ['a', 'b'] } }
        };
        return useLocalesStore()
            .fetchApiDictionary('es')
            .then((dictionary) => {
                expect(dictionary).toEqual({
                    'generic.search': 'Buscar',
                    'generic.list.0': 'a',
                    'generic.list.1': 'b'
                });
            });
    });

    it('answers an empty dictionary for a language the API has no file for', () => {
        // A dynamic-only language is the normal case for a freshly added one, not an error.
        vi.mocked(orvalMutator).mockRejectedValueOnce(new Error('404'));
        return useLocalesStore()
            .fetchApiDictionary('xx')
            .then((dictionary) => {
                expect(dictionary).toEqual({});
            });
    });
});

describe('entriesPageTotal', () => {
    it("is the server's page count for THIS search, not the local cache divided by page size", () => {
        responses['GET /locales/fr/entries'] = {
            items: [{ ...ENTRY, id: 'fr-1', locale: 'fr' }],
            meta: { page: 1, pageSize: 10, totalItems: 1, totalPages: 1 }
        };
        const store = useLocalesStore();
        store.filters = { tag: 'fr' };
        return store
            .watchSearchEntries()
            .search()
            .then(() => {
                expect(store.entriesPageTotal).toBe(1);
            });
    });
});

describe('fetchBundledDictionary', () => {
    it('flattens the bundled dictionary of a shipped language', () =>
        useLocalesStore()
            .fetchBundledDictionary('en')
            .then((dictionary) => {
                expect(dictionary['generic.search']).toBe('Search');
            }));

    it('answers an empty dictionary for a language this build does not ship', () =>
        useLocalesStore()
            .fetchBundledDictionary('kl')
            .then((dictionary) => {
                expect(dictionary).toEqual({});
            }));
});

describe('the app registry', () => {
    it('loads the apps and names the backend one', () => {
        const store = useLocalesStore();
        return store.fetchApps().then(() => {
            expect(store.apps.map(({ id }) => id)).toEqual(['demo-be', 'demo-fe']);
            expect(store.backendApp).toBe('demo-be');
            expect(store.appLabel('demo-be')).toBe('API');
            // A stranger renders as its id rather than as nothing.
            expect(store.appLabel('nobody')).toBe('nobody');
        });
    });

    it("knows this build's own app without asking the API", () => {
        expect(useLocalesStore().ownApp).toBe('demo-fe');
    });
});

/**
 * Every write is refused with `refusal`; a `GET` then answers `read`, or fails with it when it is
 * itself a problem.
 */
const refuses = (refusal: Problem, read: unknown) =>
    vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) => {
        if (config.method?.toUpperCase() !== 'GET')
            // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
            return Promise.reject(refusal);
        return read instanceof Object && 'status' in read
            ? // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- as above
              Promise.reject(read)
            : Promise.resolve(parseOrvalFixture(config.method, config.url, read));
    });

/** The problem a delete of something gone is answered with. */
const GONE = aProblem(404, [{ code: 'NOT_FOUND', message: 'Not found' }]);

/** A read that answers nothing usable. */
const DOWN = aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }]);

/** Every call made, as `METHOD url`. */
const sentCalls = () =>
    vi.mocked(orvalMutator).mock.calls.map(([config]) => `${config.method} ${config.url}`);

const STALE = aProblem(412, [{ code: 'PRECONDITION_FAILED', message: 'Stale' }]);

const STATUS_DOORS = [
    [
        'activate',
        ERROR_CODES.LOCALE_LANGUAGE_ALREADY_ACTIVE,
        (store: ReturnType<typeof useLocalesStore>) => store.activateLanguage('es'),
        true
    ],
    [
        'deactivate',
        ERROR_CODES.LOCALE_LANGUAGE_ALREADY_INACTIVE,
        (store: ReturnType<typeof useLocalesStore>) => store.deactivateLanguage('es'),
        false
    ]
] as const;

describe('useLocalesStore, a write sent twice', () => {
    it('edit: done when a 412 is followed by the language as sent', () => {
        refuses(STALE, { ...LANGUAGE, name: 'Castilian' });
        return useLocalesStore()
            .editLanguage('es', { name: 'Castilian ', direction: 'ltr' })
            .then((language) => {
                expect(language).toMatchObject({ name: 'Castilian' });
            });
    });

    it('edit: refused when the language is otherwise, or cannot be read', () => {
        refuses(STALE, { ...LANGUAGE, name: 'Theirs' });
        const store = useLocalesStore();
        return expect(store.editLanguage('es', { name: 'Castilian' }))
            .rejects.toBe(STALE)
            .then(() => {
                refuses(STALE, DOWN);
                return expect(store.editLanguage('es', { name: 'Castilian' })).rejects.toBe(STALE);
            });
    });

    it('edit: does not read again after any other refusal', () => {
        refuses(DOWN, LANGUAGE);
        return expect(useLocalesStore().editLanguage('es', { name: 'Spanish' }))
            .rejects.toBe(DOWN)
            .then(() => {
                expect(sentCalls()).toEqual(['PATCH /locales/es']);
            });
    });

    it.each(STATUS_DOORS)('%s: done when it already is so', (_, code, send, active) => {
        refuses(aProblem(409, [{ code, message: 'Already' }]), { ...LANGUAGE, active });
        return send(useLocalesStore()).then((language) => {
            expect(language).toMatchObject({ active });
        });
    });

    it.each(STATUS_DOORS)(
        '%s: refused when it is not, keeping what was read',
        (_, code, send, active) => {
            const refusal = aProblem(409, [{ code, message: 'Already' }]);
            refuses(refusal, { ...LANGUAGE, active: !active });
            const store = useLocalesStore();
            return expect(send(store))
                .rejects.toBe(refusal)
                .then(() => {
                    expect(store.capabilities).toContainEqual(
                        expect.objectContaining({ tag: 'es', active: !active })
                    );
                    refuses(refusal, DOWN);
                    return expect(send(store)).rejects.toBe(refusal);
                });
        }
    );

    it.each([
        [
            'language',
            (store: ReturnType<typeof useLocalesStore>) => store.removeLanguage('es'),
            'GET /locales/es',
            LANGUAGE
        ],
        [
            'entry',
            (store: ReturnType<typeof useLocalesStore>) =>
                store.removeEntry('es', 'demo-fe', 'locale-entry-1'),
            'GET /locales/es/apps/demo-fe/entries/locale-entry-1',
            ENTRY
        ]
    ] as const)(
        '%s delete: done on two 404s, refused while it is read',
        (_, send, read, record) => {
            refuses(GONE, GONE);
            const store = useLocalesStore();
            return send(store)
                .then(() => {
                    expect(sentCalls()).toContain(read);
                    refuses(GONE, record);
                    return expect(send(store)).rejects.toBe(GONE);
                })
                .then(() => {
                    refuses(GONE, DOWN);
                    return expect(send(store)).rejects.toBe(GONE);
                });
        }
    );
});
