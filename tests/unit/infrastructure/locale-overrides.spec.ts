import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

/**
 * The two locale answers belong to the `locales` module's contract, which this tier does not ship:
 * a fixture is a plain object here, not parsed against a generated schema; the source under test
 * reads it through its own types (`RemoteLocaleList`, `TranslationDictionaries`).
 *
 * @param _schema - the name of the answer the fixture stands for
 * @param body - the fixture
 */
const contractResponse = (_schema: string, body: unknown): unknown => body;

/** The names of the answers the fixtures stand for. */
const schemas = {
    ListLocalesResponse: 'ListLocalesResponse',
    GetLocaleMessagesResponse: 'GetLocaleMessagesResponse'
};

/**
 * Runtime locale discovery and the override tier — `src/infrastructure/locale-overrides.ts`.
 *
 * The property every test here defends is the same one: **none of this may ever be load-bearing**.
 * The bundled `src/locales/*.json` is the floor, and every function below must degrade to it — so
 * each resolves, never rejects, and the app is fully usable when all of them return nothing.
 *
 * The second property is the merge itself: overrides win PER KEY and the merge is DEEP. A shallow
 * one would let a single edited string delete every sibling under its group, which is the failure
 * this tier is most likely to ship with and the one nobody would report as a merge bug.
 *
 * The source the `locales` module registers is replaced by a fake that answers from the mocks below,
 * at the network boundary; everything else is real.
 */

/**
 * `vi.fn()` deliberately left untyped: these mocks return partial, case-by-case fixture shapes
 * the real generated envelope types would refuse, and that looseness is the point of a mock.
 */
const getLocalesMock = vi.fn();

/** Stub for the locale-messages API call. */
const getLocaleMessagesMock = vi.fn();

/** The fetch helpers under test, imported after the mocks are in place. */
const {
    fetchRemoteLocales,
    fetchLocaleOverrides,
    mergeRemoteLocales,
    isDraftLanguage,
    withLocaleOverrides,
    refreshRunningLocale,
    registerLocaleOverrides
} = await import('@/infrastructure/locale-overrides.ts');

/** The shared i18n instance and its language list. */
const { i18n, supportedLanguages } = await import('@/i18n');

/** The logger the fetchers report to, from the same module registry as the code under test. */
const { logger } = await import('@/infrastructure/utils/logger.ts');

/** What the fetchers said, so a case can tell a quiet answer from a reported one. */
let warned: ReturnType<typeof vi.spyOn>;

/** The rejection a call to the API gets when it answers `status`. */
const answeredWith = (status: number) => ({ status, errors: [] });

/** `supportedLanguages` is module state shared with the app-wide instance. */
let snapshot: string[] = [];

/**
 * A capability row as `GET /locales` publishes one.
 *
 * The endpoint answers CAPABILITIES, not bare tags: `apps` says whether the API can answer in
 * that language (`api`), whether a dictionary can be downloaded for it (`app`), or both.
 *
 * @param tag - the language tag
 * @param apps - which apps have words in that language
 * @param state - `active` and `source`; a deployed file the deployment switched off reads `static` and off
 * @returns the capability row
 */
const capability = (
    tag: string,
    apps: string[] = ['demo-be', 'demo-fe'],
    { active = true, source = 'both' }: { active?: boolean; source?: string } = {}
) => ({
    tag,
    baseLanguage: tag.slice(0, 2),
    name: tag,
    nativeName: tag,
    direction: 'ltr',
    active,
    apps,
    source,
    entryCount: 0,
    revision: 1,
    actions: { update: false, activate: false, deactivate: false, delete: false }
});

/**
 * A manifest with or without a draft language, as two callers would be served.
 *
 * @param withDraft - whether the caller may see the draft language `es`
 * @returns the manifest response
 */
const manifest = (withDraft: boolean) =>
    contractResponse(schemas.ListLocalesResponse, {
        locales: [capability('en'), ...(withDraft ? [capability('es')] : [])],
        default: 'en',
        fallback: 'en'
    });

/** The fake source: what the `locales` module registers, answering from the mocks above. */
const registerFakeSource = () =>
    registerLocaleOverrides({
        listLocales: (timeoutMs) => getLocalesMock({ timeout: timeoutMs }) as Promise<never>,
        getLocaleMessages: (locale, app) =>
            (getLocaleMessagesMock(locale, { app }) as Promise<{ messages: never }>).then(
                (response) => response.messages
            )
    });

beforeEach(() => {
    vi.clearAllMocks();
    warned = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);
    registerFakeSource();
    snapshot = [...supportedLanguages];
    getLocalesMock.mockResolvedValue(
        contractResponse(schemas.ListLocalesResponse, {
            locales: [capability('en'), capability('it')],
            default: 'en',
            fallback: 'en'
        })
    );
    getLocaleMessagesMock.mockResolvedValue(
        contractResponse(schemas.GetLocaleMessagesResponse, {
            locale: 'it',
            revision: 1,
            messages: { greeting: 'Ciao' }
        })
    );
});

afterEach(() => {
    supportedLanguages.splice(0, Infinity, ...snapshot);
});

describe('fetchRemoteLocales', () => {
    it('returns the languages the API reports', () => {
        return expect(fetchRemoteLocales()).resolves.toEqual(['en', 'it']);
    });

    /**
     * Both apps belong in the switcher, and they are different offers — the frontend translates the
     * interface, `api` translates what the API says. A language with one and not the other is
     * half-usable, which is a state a person chose and not one to filter away: see the note on
     * `fetchRemoteLocales` about why nothing here reconciles the two sides.
     */
    it.each([
        ['downloadable only', ['demo-fe']],
        ['answerable only', ['demo-be']],
        ['both', ['demo-be', 'demo-fe']]
    ])('keeps a language that is %s', (_label, apps) => {
        getLocalesMock.mockResolvedValue(
            contractResponse(schemas.ListLocalesResponse, {
                locales: [capability('es', apps)],
                default: 'en',
                fallback: 'en'
            })
        );
        return expect(fetchRemoteLocales()).resolves.toEqual(['es']);
    });

    /**
     * A deployed file the deployment has switched off keeps its row in every caller's manifest, as off.
     * A visitor gets the deployed file alone (`static`); there is nothing of theirs to preview.
     */
    it('leaves out a deployed language the deployment has switched off', () => {
        getLocalesMock.mockResolvedValue(
            contractResponse(schemas.ListLocalesResponse, {
                locales: [
                    capability('en'),
                    capability('it', ['demo-be'], { active: false, source: 'static' })
                ],
                default: 'en',
                fallback: 'en'
            })
        );
        return expect(fetchRemoteLocales()).resolves.toEqual(['en']);
    });

    // Staff who may read drafts get the language's own row too (`both`): a draft to preview.
    it('keeps a switched-off language a staff member can preview', () => {
        getLocalesMock.mockResolvedValue(
            contractResponse(schemas.ListLocalesResponse, {
                locales: [
                    capability('en'),
                    capability('it', ['demo-be', 'demo-fe'], { active: false, source: 'both' })
                ],
                default: 'en',
                fallback: 'en'
            })
        );
        return expect(fetchRemoteLocales()).resolves.toEqual(['en', 'it']);
    });

    it('drops a language that claims no app at all', () => {
        /**
         * Off-contract on purpose (`apps` has `minItems: 1`), so not run through the schema:
         * this is the defence against a counterpart that breaks that rule.
         */
        getLocalesMock.mockResolvedValue({
            locales: [capability('en'), { ...capability('es'), apps: [] }],
            default: 'en',
            fallback: 'en'
        });
        return expect(fetchRemoteLocales()).resolves.toEqual(['en']);
    });

    it('returns an empty list, and says so, when the API is unreachable', () => {
        getLocalesMock.mockRejectedValue(new Error('network down'));
        return expect(fetchRemoteLocales())
            .resolves.toEqual([])
            .then(() => {
                expect(warned).toHaveBeenCalledOnce();
            });
    });

    it('says so again on every call, so a persistent outage stays visible', () => {
        getLocalesMock.mockRejectedValue(answeredWith(503));
        return fetchRemoteLocales()
            .then(() => fetchRemoteLocales())
            .then(() => {
                expect(warned).toHaveBeenCalledTimes(2);
            });
    });

    it('stays quiet when an older API has no such route (404)', () => {
        getLocalesMock.mockRejectedValue(answeredWith(404));
        return expect(fetchRemoteLocales())
            .resolves.toEqual([])
            .then(() => {
                expect(warned).not.toHaveBeenCalled();
            });
    });

    /**
     * this is a boot-blocking read — `main.ts` awaits `mergeRemoteLocales`, which runs this same
     * read, before the app can mount — so it must not sit on the client's ordinary 10s default
     * while the first paint waits behind it.
     */
    it('asks with a short, boot-specific timeout', () => {
        // eslint-disable-next-line @typescript-eslint/no-floating-promises -- fetchRemoteLocales never rejects (an unreachable API resolves an empty list)
        void fetchRemoteLocales();

        expect(getLocalesMock).toHaveBeenCalledWith(
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vitest types `expect.any()` as `any`, since it is a placeholder matcher usable against anything
            expect.objectContaining({ timeout: expect.any(Number) })
        );
        const [{ timeout }] = getLocalesMock.mock.calls.at(-1) as [{ timeout: number }];
        expect(timeout).toBeLessThanOrEqual(2000);
    });

    /**
     * An older API, or a different one entirely — these boilerplates are meant to be recombined,
     * so a counterpart without the endpoint is a supported configuration, not a fault.
     */
    it('returns an empty list when the API does not implement the endpoint', () => {
        getLocalesMock.mockResolvedValue(undefined);
        return expect(fetchRemoteLocales()).resolves.toEqual([]);
    });
});

describe('with no registered source', () => {
    beforeEach(() => {
        registerLocaleOverrides(undefined);
    });

    it('offers nothing and asks nothing: the bundled languages stand alone', () =>
        fetchRemoteLocales().then((tags) => {
            expect(tags).toEqual([]);
            expect(getLocalesMock).not.toHaveBeenCalled();
        }));

    it('merges no override and asks nothing', () =>
        fetchLocaleOverrides('it').then((overrides) => {
            expect(overrides).toEqual({});
            expect(getLocaleMessagesMock).not.toHaveBeenCalled();
        }));
});

describe('fetchLocaleOverrides', () => {
    it('returns what has been edited for that language', () => {
        return expect(fetchLocaleOverrides('it'))
            .resolves.toEqual({ greeting: 'Ciao' })
            .then(() => {
                // Named app: the API builds THIS frontend's dictionary, never another client's.
                expect(getLocaleMessagesMock).toHaveBeenCalledWith('it', { app: 'demo-fe' });
            });
    });

    it('returns nothing rather than rejecting when the fetch fails, and says so', () => {
        getLocaleMessagesMock.mockRejectedValue(new Error('network down'));
        return expect(fetchLocaleOverrides('it'))
            .resolves.toEqual({})
            .then(() => {
                expect(warned).toHaveBeenCalledWith(
                    expect.stringContaining('it'),
                    expect.any(Error)
                );
            });
    });

    it('stays quiet on a 404: nothing has been edited for that language', () => {
        getLocaleMessagesMock.mockRejectedValue(answeredWith(404));
        return expect(fetchLocaleOverrides('it'))
            .resolves.toEqual({})
            .then(() => {
                expect(warned).not.toHaveBeenCalled();
            });
    });

    /**
     * A 404 is the ordinary answer for a language nobody has edited, and for a deactivated one.
     * Both mean the same thing to a client, which is why neither is treated as a failure.
     */
    it('returns nothing when the API has no such locale', () => {
        getLocaleMessagesMock.mockResolvedValue(undefined);
        return expect(fetchLocaleOverrides('kl')).resolves.toEqual({});
    });
});

describe('mergeRemoteLocales', () => {
    it('adds a language the API offers and this build does not bundle', () => {
        getLocalesMock.mockResolvedValue(
            contractResponse(schemas.ListLocalesResponse, {
                locales: [capability('en'), capability('es')],
                default: 'en',
                fallback: 'en'
            })
        );

        return mergeRemoteLocales().then((added) => {
            expect(added).toEqual(['es']);
            expect(supportedLanguages).toContain('es');
        });
    });

    it('adds nothing twice, however often it runs', () => {
        getLocalesMock.mockResolvedValue(
            contractResponse(schemas.ListLocalesResponse, {
                locales: [capability('es')],
                default: 'en',
                fallback: 'en'
            })
        );

        return mergeRemoteLocales()
            .then(() => mergeRemoteLocales())
            .then(() => {
                expect(supportedLanguages.filter((locale) => locale === 'es')).toHaveLength(1);
            });
    });

    /**
     * The frontend bundles its own copy of `it`; only the manifest's `active: false` tells it to
     * stop. Taken out of the list, the switcher stops offering it and the locale guard redirects
     * an `/it/…` address to the default language.
     */
    it('takes a bundled language away once the deployment has switched it off', () => {
        getLocalesMock.mockResolvedValue(
            contractResponse(schemas.ListLocalesResponse, {
                locales: [
                    capability('en'),
                    capability('it', ['demo-be'], { active: false, source: 'static' })
                ],
                default: 'en',
                fallback: 'en'
            })
        );
        expect(supportedLanguages).toContain('it');

        return mergeRemoteLocales().then(() => {
            expect(supportedLanguages).not.toContain('it');
            expect(supportedLanguages).toContain('en');
        });
    });

    /**
     * The manifest differs per caller: a re-read after sign-out must drop the draft language the
     * signed-in read added, and a re-read after sign-in must bring it back.
     */
    it('follows the caller: a draft language appears on sign-in and goes on sign-out', () => {
        getLocalesMock.mockResolvedValue(manifest(true));
        return mergeRemoteLocales()
            .then(() => {
                expect(supportedLanguages).toContain('es');
                getLocalesMock.mockResolvedValue(manifest(false));
                return mergeRemoteLocales();
            })
            .then(() => {
                expect(supportedLanguages).not.toContain('es');
                expect(supportedLanguages).toContain('en');
            });
    });

    /**
     * A draft is an offered language that is switched off: the switcher labels it, and choosing it
     * is the opt-in to preview its translated text.
     */
    it('marks a staff-visible switched-off language as a draft, and a live one not', () => {
        getLocalesMock.mockResolvedValue(
            contractResponse(schemas.ListLocalesResponse, {
                locales: [
                    capability('en'),
                    capability('es', ['demo-be', 'demo-fe'], { active: false, source: 'both' })
                ],
                default: 'en',
                fallback: 'en'
            })
        );

        return mergeRemoteLocales().then(() => {
            expect(isDraftLanguage('es')).toBe(true);
            expect(isDraftLanguage('en')).toBe(false);
        });
    });

    it("does not mark a visitor's language: the switched-off row never reaches the list", () => {
        getLocalesMock.mockResolvedValue(
            contractResponse(schemas.ListLocalesResponse, {
                locales: [
                    capability('en'),
                    capability('it', ['demo-be'], { active: false, source: 'static' })
                ],
                default: 'en',
                fallback: 'en'
            })
        );

        return mergeRemoteLocales().then(() => {
            expect(isDraftLanguage('it')).toBe(false);
        });
    });

    it('forgets the drafts on a re-read, so sign-out empties them', () => {
        getLocalesMock.mockResolvedValue(
            contractResponse(schemas.ListLocalesResponse, {
                locales: [
                    capability('en'),
                    capability('es', ['demo-be', 'demo-fe'], { active: false, source: 'both' })
                ],
                default: 'en',
                fallback: 'en'
            })
        );

        return mergeRemoteLocales()
            .then(() => {
                expect(isDraftLanguage('es')).toBe(true);
                getLocalesMock.mockResolvedValue(manifest(false));
                return mergeRemoteLocales();
            })
            .then(() => {
                expect(isDraftLanguage('es')).toBe(false);
            });
    });

    it('keeps a bundled language a staff member can still preview', () => {
        getLocalesMock.mockResolvedValue(
            contractResponse(schemas.ListLocalesResponse, {
                locales: [
                    capability('en'),
                    capability('it', ['demo-be', 'demo-fe'], { active: false, source: 'both' })
                ],
                default: 'en',
                fallback: 'en'
            })
        );

        return mergeRemoteLocales().then(() => {
            expect(supportedLanguages).toContain('it');
        });
    });

    /**
     * The default language is the target of every redirect: taking it away would leave the locale
     * guard redirecting to an address it then redirects again.
     */
    it.each([
        ['default', 'it', 'en'],
        ['fallback', 'en', 'it']
    ])("never takes away the deployment's %s language", (_label, defaultTag, fallbackTag) => {
        getLocalesMock.mockResolvedValue(
            contractResponse(schemas.ListLocalesResponse, {
                locales: [
                    capability('en', ['demo-be'], { active: false, source: 'static' }),
                    capability('it', ['demo-be'], { active: false, source: 'static' })
                ],
                default: defaultTag,
                fallback: fallbackTag
            })
        );

        return mergeRemoteLocales().then(() => {
            expect(supportedLanguages).toEqual(expect.arrayContaining(['en', 'it']));
        });
    });

    it('leaves the bundled languages alone when the API is unreachable', () => {
        getLocalesMock.mockRejectedValue(new Error('network down'));

        return mergeRemoteLocales().then((added) => {
            expect(added).toEqual([]);
            expect(supportedLanguages).toEqual(snapshot);
        });
    });
});

describe('withLocaleOverrides', () => {
    it('layers what has been edited over what was bundled', () => {
        getLocaleMessagesMock.mockResolvedValue(
            contractResponse(schemas.GetLocaleMessagesResponse, {
                locale: 'it',
                revision: 1,
                messages: { greeting: 'Ciao dal database' }
            })
        );

        return withLocaleOverrides('it', { greeting: 'Ciao', farewell: 'Addio' }).then((merged) => {
            expect(merged).toEqual({ greeting: 'Ciao dal database', farewell: 'Addio' });
        });
    });

    /**
     * A language this build ships no file for. The overrides ARE the dictionary, and everything
     * they do not carry is left for `fallbackLocale` to answer key by key.
     */
    it('is the whole dictionary for a language the bundle does not have', () => {
        getLocaleMessagesMock.mockResolvedValue(
            contractResponse(schemas.GetLocaleMessagesResponse, {
                locale: 'it',
                revision: 1,
                messages: { navigation: { home: 'Inicio' } }
            })
        );

        return withLocaleOverrides('es', {}).then((merged) => {
            expect(merged).toEqual({ navigation: { home: 'Inicio' } });
        });
    });

    it('still returns the bundled copy when the overrides cannot be fetched', () => {
        getLocaleMessagesMock.mockRejectedValue(new Error('network down'));

        return withLocaleOverrides('it', { greeting: 'Ciao' }).then((merged) => {
            expect(merged).toEqual({ greeting: 'Ciao' });
        });
    });
});

/**
 * The translation admin's live-refresh pipeline. Re-derives from this
 * build's own bundle (the real `src/locales/it.json`, not a fixture) each time, rather than
 * layering fresh overrides onto whatever the running instance already has — the difference
 * between an edit showing correctly and a REVERTED edit getting stuck.
 */
describe('refreshRunningLocale', () => {
    it("merges this build's bundled dictionary with the fresh overrides, and registers it", () => {
        getLocaleMessagesMock.mockResolvedValue(
            contractResponse(schemas.GetLocaleMessagesResponse, {
                locale: 'it',
                revision: 1,
                messages: { navigation: { ['error-already-logged']: 'MODIFICATO' } }
            })
        );

        return refreshRunningLocale('it').then(() => {
            i18n.global.locale.value = 'it';
            expect(i18n.global.t('navigation.error-already-logged')).toBe('MODIFICATO');
            // A sibling under the same group the override never touched survives the merge.
            expect(i18n.global.te('navigation.label-home')).toBe(true);
        });
    });

    /**
     * The regression: merging fresh overrides onto whatever is CURRENTLY loaded would let a
     * reverted edit survive forever, since nothing would ever re-introduce the bundled default it
     * is supposed to fall back to.
     */
    it('lets a reverted override fall back to the bundled default, not the stale registered one', () => {
        getLocaleMessagesMock.mockResolvedValue(
            contractResponse(schemas.GetLocaleMessagesResponse, {
                locale: 'it',
                revision: 1,
                messages: { navigation: { ['error-already-logged']: 'MODIFICATO' } }
            })
        );

        return refreshRunningLocale('it')
            .then(() => {
                // The override is reverted: the API now answers with nothing for this key.
                getLocaleMessagesMock.mockResolvedValue(
                    contractResponse(schemas.GetLocaleMessagesResponse, {
                        locale: 'it',
                        revision: 2,
                        messages: {}
                    })
                );
                return refreshRunningLocale('it');
            })
            .then(() => {
                i18n.global.locale.value = 'it';
                expect(i18n.global.t('navigation.error-already-logged')).not.toBe('MODIFICATO');
            });
    });

    it('never rejects when the overrides cannot be fetched', () => {
        getLocaleMessagesMock.mockRejectedValue(new Error('network down'));
        return expect(refreshRunningLocale('it')).resolves.toBeUndefined();
    });

    it('resolves, and says so, when registering the dictionary fails', () => {
        vi.spyOn(i18n.global, 'setLocaleMessage').mockImplementationOnce(() => {
            throw new Error('registry down');
        });
        return expect(refreshRunningLocale('it'))
            .resolves.toBeUndefined()
            .then(() => {
                expect(warned).toHaveBeenCalledWith(
                    expect.stringContaining('it'),
                    expect.any(Error)
                );
            });
    });
});
