// requires-module: notes
/**
 * Router wiring, for the core cut, which keeps no About, FAQ or
 * Contact route.
 *
 * `tests/unit/kernel/route-access.spec.ts` proves `canAccess` decides correctly. This
 * proves the enforcement is actually *attached*, and that every route declares the requirement it
 * should — a route that quietly loses its `meta.access` is indistinguishable from a public one.
 *
 * Enforcement is therefore mocked here: what is under test is the router's own behaviour (the
 * locale redirect, the 404 catch-alls, the global auth restore, the error → redirect mapping) and
 * the declarations on the route records.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { signInLocation } from '@/app/router/navigation.ts';

/** Stub for the session restore the router's guard awaits. */
const tryRestoreAuth = vi.fn(() => Promise.resolve());

/**
 * Returns nothing, i.e. "let the navigation through". Left untyped against the real
 * `enforceRouteAccess`: this suite calls it with only the one argument it cares about
 * (`mockImplementationOnce(() => order.push(...))`), which the real 2-argument signature refuses.
 */
const enforceRouteAccess = vi.fn();

vi.mock('@/app/guards/authentications.ts', () => ({
    tryRestoreAuth: () => tryRestoreAuth(),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return -- deliberately untyped vi.fn(), see above
    enforceRouteAccess: (to: unknown) => enforceRouteAccess(to)
}));

vi.mock('@/infrastructure/observability/store.ts', () => ({
    useObservabilityStore: () => ({ captureException: vi.fn() })
}));

/** Fresh router per test: it holds navigation state, and history is global. */
const loadRouter = () => {
    vi.resetModules();
    return import('@/app/router').then(({ default: router }) =>
        router
            .push('/')
            .then(() => router.isReady())
            .then(() => router)
    );
};

/**
 * Pay for the router's module graph once, outside any test's budget.
 *
 * `@/app/router` pulls in every view, and therefore Vuetify — the most expensive import in the suite.
 * `vi.resetModules()` in `loadRouter` clears the module registry but NOT Vite's transform cache,
 * so only the first import in this file actually transpiles anything; the rest are cheap.
 *
 * Left inside the first test, that one-off cost is charged to it, and under `--coverage` the
 * added instrumentation pushed it past the 5s default — a test that passed alone, passed in
 * `test:unit`, and failed only in `test:unit:coverage`. Warming it here keeps every real case on
 * the tight default budget, which is where a genuine hang should still be caught.
 */
beforeAll(async () => {
    await import('@/app/router');
}, 60_000);

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    history.replaceState({}, '', '/');
});

/**
 * The tab title and the route announcer (WCAG 2.4.2 / 4.1.3), both written by the same
 * `afterEach` from the route's `meta.title`.
 *
 * `Home` is the platform's own route and its key is in the shared dictionary, so the assertion
 * is on a TRANSLATED title. `NotePublished` is a module route whose dictionary is not registered
 * here, so its key comes back as itself — which still proves the record carries one.
 */
describe('document title and announcer', () => {
    it('sets the tab title to the page title and the app name', () =>
        loadRouter().then(() => {
            expect(document.title).toBe('Home — Guebbit');
        }));

    it('reads the app name from VITE_APP_NAME', () => {
        vi.stubEnv('VITE_APP_NAME', 'Acme Shop');
        return loadRouter().then(() => {
            expect(document.title).toBe('Home — Acme Shop');
        });
    });

    it('follows the route', () =>
        loadRouter().then((router) =>
            router.push('/en/notes/published/an-example').then(() => {
                expect(document.title).toBe('note-published-page.page-title — Guebbit');
            })
        ));

    it('tells the announcer the same title', () =>
        loadRouter().then((router) =>
            import('@/app/router/announcer.ts').then(({ routeAnnouncement }) =>
                router.push('/en/notes/published/an-example').then(() => {
                    expect(routeAnnouncement.value).toBe('note-published-page.page-title');
                })
            )
        ));

    /**
     * Every route that renders a page declares a title. The shell's own records are the ones
     * a platform spec may name; each module pins its own in `src/modules/<name>/tests/routes.spec.ts`.
     */
    it.each(['Home', 'Error'])('declares a title on the %s route', (name) =>
        loadRouter().then((router) => {
            expect(
                router.resolve({ name, params: { locale: 'en', status: '404' } }).meta.title
            ).toBeTruthy();
        })
    );

    /**
     * A navigation that never lands must not overwrite the title of the page the visitor is
     * still actually looking at.
     */
    it('leaves the tab title and the announcer alone when the navigation is aborted', () =>
        loadRouter().then((router) => {
            const titleBefore = document.title;
            // A guard that blocks only the target route, so the block is scoped to this test.
            const unregister = router.beforeEach((to) =>
                to.name === 'NotePublished' ? false : undefined
            );

            return router.push('/en/notes/published/an-example').then((failure) =>
                import('@/app/router/announcer.ts').then(({ routeAnnouncement }) => {
                    unregister();
                    expect(failure).toBeTruthy();
                    expect(document.title).toBe(titleBefore);
                    expect(routeAnnouncement.value).not.toBe('note-published-page.page-title');
                })
            );
        }));
});

/** The page's robots meta content, or `null` when it has none. */
const robotsContent = () =>
    document.head.querySelector('meta[name="robots"]')?.getAttribute('content') ?? null;

/**
 * Pages that must stay out of search: any route behind `meta.access`, and the error page. The
 * robots meta is written by the same `afterEach` as the title, from the route table alone.
 */
describe('robots meta', () => {
    afterEach(() => {
        document.head.querySelector('meta[name="robots"]')?.remove();
    });

    it('marks a route with meta.access as noindex', () =>
        loadRouter().then((router) =>
            router.push('/en/notes').then(() => {
                expect(robotsContent()).toBe('noindex');
            })
        ));

    it('marks the error page as noindex', () =>
        loadRouter().then((router) =>
            router.push('/en/error/404').then(() => {
                expect(robotsContent()).toBe('noindex');
            })
        ));

    it('leaves a public route without one', () =>
        loadRouter().then((router) =>
            router.push('/en/notes/published/an-example').then(() => {
                expect(robotsContent()).toBeNull();
            })
        ));

    it('removes it again when the visitor goes back to a public route', () =>
        loadRouter().then((router) =>
            router
                .push('/en/notes')
                .then(() => router.push('/en/notes/published/an-example'))
                .then(() => {
                    expect(robotsContent()).toBeNull();
                    expect(document.head.querySelectorAll('meta[name="robots"]')).toHaveLength(0);
                })
        ));

    it('keeps a single tag across several private pages', () =>
        loadRouter().then((router) =>
            router
                .push('/en/notes')
                .then(() => router.push('/en/error/500'))
                .then(() => {
                    expect(document.head.querySelectorAll('meta[name="robots"]')).toHaveLength(1);
                })
        ));
});

describe('locale handling', () => {
    it('redirects the bare root to the locale-prefixed home', () =>
        loadRouter().then((router) => {
            expect(router.currentRoute.value.name).toBe('Home');
            expect(router.currentRoute.value.params.locale).toBeTruthy();
        }));
});

describe('unknown routes', () => {
    it('sends an unknown path under a locale to the 404 error page, keeping the locale', () =>
        loadRouter().then((router) =>
            router.push('/en/this-does-not-exist').then(() => {
                expect(router.currentRoute.value.name).toBe('Error');
                expect(router.currentRoute.value.params.status).toBe('404');
                expect(router.currentRoute.value.params.locale).toBe('en');
            })
        ));

    /**
     * An address with no locale but a real page's name keeps its path: `/notes` is the notes
     * list under the default locale, not an unsupported locale that falls back to Home.
     */
    it('keeps the path of a locale-less address for a page the app serves', () =>
        loadRouter().then((router) =>
            router.push('/notes?tag=a').then(() => {
                expect(router.currentRoute.value.name).toBe('NotesList');
                expect(router.currentRoute.value.params.locale).not.toBe('notes');
                expect(router.currentRoute.value.query.tag).toBe('a');
            })
        ));

    it('keeps a deeper locale-less path too', () =>
        loadRouter().then((router) =>
            router.push('/notes/published/an-example').then(() => {
                expect(router.currentRoute.value.name).toBe('NotePublished');
            })
        ));

    /**
     * A single unknown segment is indistinguishable from a locale: `/:locale` matches it, the
     * empty child matches the rest, and `localeChoice` then rewrites the unsupported locale to
     * the default one. So `/nonsense` lands on Home, not on the 404 page — the top-level
     * `/:catchAll(.*)` route is only reachable for paths that cannot be read as a locale at all.
     * Asserted here so the behaviour is a decision on record rather than a surprise.
     */
    it('treats a single unknown segment as a locale and lands on home', () =>
        loadRouter().then((router) =>
            router.push('/nonsense').then(() => {
                expect(router.currentRoute.value.name).toBe('Home');
                expect(router.currentRoute.value.params.locale).not.toBe('nonsense');
            })
        ));

    /**
     * A deep unknown path is caught by the LOCALE-scoped catch-all, not the top-level one.
     *
     * `/:locale` matches a single segment, so `/a/b/c` reads as locale `a` with `b/c` left for
     * the children — where `:catchAll(.*)` takes it. Together with the case above, this is what
     * makes the top-level `/:catchAll(.*)` route unreachable: every path is either `/`, or has a
     * first segment that `/:locale` accepts.
     *
     * Recorded rather than deleted, because "unreachable" is a claim about the route table that
     * only holds while `/:locale` stays a single-segment param — and this test is what would fail
     * if that changed.
     */
    it('sends a deep unknown path to the locale-scoped 404', () =>
        loadRouter().then((router) =>
            router.push('/en/nope/nope/nope').then(() => {
                expect(router.currentRoute.value.name).toBe('Error');
                expect(router.currentRoute.value.params.status).toBe('404');
                expect(router.currentRoute.value.params.message).toBe('error-page.not-found');
                expect(router.currentRoute.value.params.locale).toBe('en');
            })
        ));
});

describe('global auth restore', () => {
    it('runs on the initial navigation', () =>
        loadRouter().then(() => {
            expect(tryRestoreAuth).toHaveBeenCalled();
        }));

    it('runs again on every subsequent navigation', () =>
        loadRouter().then((router) => {
            const callsAfterBoot = tryRestoreAuth.mock.calls.length;

            return router.push('/en/notes/published/an-example').then(() => {
                expect(tryRestoreAuth.mock.calls.length).toBeGreaterThan(callsAfterBoot);
            });
        }));
});

describe('access enforcement', () => {
    it('runs on every navigation, public routes included', () =>
        loadRouter().then((router) =>
            router.push('/en/notes/published/an-example').then(() => {
                /**
                 * Enforcement is global, so it is reached even where it has nothing to enforce.
                 * That is the point: a route cannot opt out of being checked by omission.
                 */
                expect(enforceRouteAccess).toHaveBeenCalled();
            })
        ));

    it('runs only after the auth restore has settled', () =>
        loadRouter().then((router) => {
            const order: string[] = [];
            tryRestoreAuth.mockImplementationOnce(() =>
                Promise.resolve().then(() => {
                    order.push('restore');
                })
            );
            enforceRouteAccess.mockImplementationOnce(() => {
                order.push('enforce');
            });

            // Reversed, an authenticated visitor who reloads is bounced to login on every hit.
            return router.push('/en/notes/published/an-example').then(() => {
                expect(order).toEqual(['restore', 'enforce']);
            });
        }));

    /*
     * The per-route access DECLARATIONS moved to `src/modules/<name>/tests/routes.spec.ts`.
     *
     * They were a table of domain paths here, which meant deleting a domain broke a platform
     * spec about the router shell. What belongs at this level is that enforcement is attached
     * and correctly ordered — asserted above using the two routes the shell owns itself.
     */
});

/** The secret part of a key: 43 characters, `_` and `-` among them. */
const SECRET = `${'aB3_-'.repeat(8)}xyz`;

/**
 * A link that carries a whole key: the address holds the public name only, before the log, the
 * sign-in's `?continue=` or a page reads it.
 */
describe('a whole key in the address', () => {
    const page = '/en/notes/published/an-example';

    it.each([
        ['an API key', `?q=sk_a1b2c3d4_${SECRET}`, '?q=sk_a1b2c3d4'],
        ['a personal token', `?q=pat_a1b2c3d4_${SECRET}`, '?q=pat_a1b2c3d4'],
        ['a public name with `_` and `-`', `?q=sk_a_b-c_d4_${SECRET}`, '?q=sk_a_b-c_d4'],
        ['a longer secret', `?q=sk_a1b2c3d4_${SECRET}zz`, '?q=sk_a1b2c3d4'],
        ['text glued before it', `?q=Bearer%20sk_a1b2c3d4_${SECRET}`, '?q=Bearer+sk_a1b2c3d4'],
        [
            'every one of a repeated parameter',
            `?q=a&q=sk_a1b2c3d4_${SECRET}&q=pat_e5f6g7h8_${SECRET}`,
            '?q=a&q=sk_a1b2c3d4&q=pat_e5f6g7h8'
        ],
        ['percent-encoded characters', `?q=%73k%5Fa1b2c3d4%5F${SECRET}`, '?q=sk_a1b2c3d4'],
        [
            'an address inside the address',
            `?continue=%2Fen%2Fnotes%3Ftext%3Dsk_a1b2c3d4_${SECRET}%26page%3D2`,
            '?continue=/en/notes?text=sk_a1b2c3d4%26page=2'
        ],
        ['a fragment', `#key=sk_a1b2c3d4_${SECRET}`, '#key=sk_a1b2c3d4']
    ])('is cut to its name: %s', (_what, carried, kept) =>
        loadRouter().then((router) =>
            router.push(page + carried).then(() => {
                expect(router.currentRoute.value.fullPath).toBe(page + kept);
                expect(history.state).toMatchObject({ current: page + kept });
            })
        )
    );

    it.each([
        ['an ordinary word', '?q=desk_lamp-standard'],
        ['a public name', '?q=sk_a1b2c3d4'],
        ['a secret one character short', `?q=sk_a1b2c3d4_${SECRET.slice(1)}`],
        ['a mailed link’s token', `#token=${SECRET}${SECRET}`],
        ['an unusual but keyless spelling', '?q=a%5Fb&q=&empty']
    ])('leaves as it was written: %s', (_what, carried) =>
        loadRouter().then((router) =>
            router.push(page + carried).then(() => {
                expect(router.currentRoute.value.fullPath).toBe(page + carried);
            })
        )
    );

    it.each([
        ['the separators', `sk%5Fa1b2c3d4%5F${SECRET}`, 'sk_a1b2c3d4'],
        ['the prefix', `%73%6B_a1b2c3d4_${SECRET}`, 'sk_a1b2c3d4'],
        ['the secret', `pat_a1b2c3d4_%61${SECRET.slice(1)}`, 'pat_a1b2c3d4']
    ])('is cut from a path that percent-encodes %s', (_what, written, kept) =>
        loadRouter().then((router) =>
            router.push(`/en/notes/published/${written}`).then(() => {
                expect(router.currentRoute.value.fullPath).toBe(`/en/notes/published/${kept}`);
                expect(history.state).toMatchObject({ current: `/en/notes/published/${kept}` });
            })
        )
    );

    it.each([
        ['an encoded `_`', '/en/notes/published/a%5Fb'],
        ['an encoded `/`', '/en/notes/published/a%2Fb']
    ])('leaves a keyless path as it was written: %s', (_what, written) =>
        loadRouter().then((router) =>
            router.push(written).then(() => {
                expect(router.currentRoute.value.fullPath).toBe(written);
            })
        )
    );

    it('is gone before the access check, which copies the address into the sign-in link', () =>
        loadRouter().then((router) => {
            enforceRouteAccess.mockClear();

            return router.push(`${page}?q=sk_a1b2c3d4_${SECRET}`).then(() => {
                expect(enforceRouteAccess).toHaveBeenCalledExactlyOnceWith(
                    expect.objectContaining({ fullPath: `${page}?q=sk_a1b2c3d4` })
                );
            });
        }));

    it('takes one step of the history, so Back returns to the page before', () =>
        loadRouter().then((router) =>
            router.push('/en/notes').then(() => {
                const steps = history.length;

                return router.push(`${page}?q=sk_a1b2c3d4_${SECRET}`).then(() => {
                    expect(history.length).toBe(steps + 1);
                    expect(history.state).toMatchObject({ back: '/en/notes' });
                });
            })
        ));

    it('keeps a page’s own replace a replace, as a search written into the address is', () =>
        loadRouter().then((router) =>
            router
                .push('/en/notes')
                .then(() => router.push(page))
                .then(() => {
                    const steps = history.length;

                    return router.replace(`${page}?q=sk_a1b2c3d4_${SECRET}`).then(() => {
                        expect(history.length).toBe(steps);
                        expect(history.state).toMatchObject({ back: '/en/notes' });
                    });
                })
        ));

    it('keeps the path as written when it replaces the browser’s own keyed address', async () => {
        const router = await loadRouter();
        const written = '/en/notes/published/a%2Fb';
        await router.push('/en/notes');

        // Back or the address bar: the browser stands on the keyed address before any guard runs.
        history.pushState(null, '', `${written}?q=sk_a1b2c3d4_${SECRET}`);
        dispatchEvent(new PopStateEvent('popstate', { state: history.state as unknown }));

        await vi.waitFor(() => {
            expect(router.currentRoute.value.fullPath).toBe(`${written}?q=sk_a1b2c3d4`);
        });
        expect(location.pathname).toBe(written);
    });

    it('leaves Back working when the key is typed into the fragment of an open page', async () => {
        const router = await loadRouter();
        await router.push('/en/notes');
        await router.push(page);

        // The address bar: the browser has made its own step before any guard runs.
        location.hash = `key=sk_a1b2c3d4_${SECRET}`;
        await vi.waitFor(() => {
            expect(router.currentRoute.value.fullPath).toBe(`${page}#key=sk_a1b2c3d4`);
        });
        router.back();

        await vi.waitFor(() => {
            expect(router.currentRoute.value.fullPath).toBe(page);
        });
    });
});

/**
 * Pushes a route whose guard throws the given error, then lets `onError`'s redirect settle.
 *
 * Waits for the router to actually leave the starting route rather than for a fixed number of
 * ticks: `onError` handles the failure and issues a *second* navigation, which has its own guard
 * chain to run, so how many microtasks that takes is an implementation detail of the guards.
 */
const failNavigationWith = (error: Error) =>
    loadRouter().then((router) =>
        /*
         * Settle somewhere that is NOT Home before failing anything.
         *
         * The wait below is "did we leave `before`", and one of the redirect targets — the 401
         * fallback when this build ships no sign-in route — IS Home. Starting on Home made a
         * correct redirect indistinguishable from no redirect at all, and the helper reported
         * `still on /en` for behaviour that was right.
         */
        router.push('/en/notes/published/an-example').then(() => {
            const before = router.currentRoute.value.fullPath;
            enforceRouteAccess.mockImplementationOnce(() => {
                throw error;
            });
            return router
                .push('/en')
                .catch(() => {})
                .then(() =>
                    /**
                     * A thrown Error rather than `expect`, so this reads as a wait condition in a
                     * helper rather than as an assertion outside a test block.
                     */
                    vi.waitFor(() => {
                        if (router.currentRoute.value.fullPath === before)
                            throw new Error(`still on ${before}`);
                    })
                )
                .then(() => router);
        })
    );

describe('onError redirects', () => {
    it('sends a 401 to the sign-in page, remembering where the user was going', () =>
        failNavigationWith(Object.assign(new Error('nope'), { status: 401 })).then((router) => {
            /*
             * Which route that is belongs to whichever module provides sign-in, so the expectation
             * is computed from `signInLocation` rather than spelled `'Login'` here. What this pins
             * is the WIRING — that a 401 goes through that helper at all — while
             * `navigation.spec.ts` covers both of the helper's own branches directly.
             */
            expect(router.currentRoute.value.name).toBe(
                signInLocation(router, '/en/notes/published/an-example', 'en').name
            );
            /**
             * The point of the 401 branch: a recoverable status must not dead-end on the error
             * page, which is where every other status goes.
             */
            expect(router.currentRoute.value.name).not.toBe('Error');
        }));

    it('sends a 403 to the forbidden error page', () =>
        failNavigationWith(Object.assign(new Error('nope'), { status: 403 })).then((router) => {
            expect(router.currentRoute.value.name).toBe('Error');
            expect(router.currentRoute.value.params.status).toBe('403');
            /**
             * The reason 403 keeps a branch of its own: "you may not see this" is a different
             * thing to tell someone than whatever `error.message` happened to hold ('nope').
             */
            expect(router.currentRoute.value.params.message).toBe('navigation.error-forbidden');
        }));

    it('folds an error message this app does not own into the generic key', () =>
        /**
         * 'teapot' is free-form text a caught error happened to carry, not one of THIS app's own
         * `error-page.*`/`navigation.*` dictionary keys — showing it verbatim would leak
         * implementation detail into the page, the URL and Umami's pageview.
         */
        failNavigationWith(Object.assign(new Error('teapot'), { status: 418 })).then((router) => {
            expect(router.currentRoute.value.params.status).toBe('418');
            expect(router.currentRoute.value.params.message).toBe('error-page.unexpected');
        }));

    it('keeps an error message that IS one of this app’s own dictionary keys', () =>
        failNavigationWith(
            Object.assign(new Error('error-page.rate-limited'), { status: 418 })
        ).then((router) => {
            expect(router.currentRoute.value.params.message).toBe('error-page.rate-limited');
        }));

    it('collapses a 5xx status to a plain 500', () =>
        /*
         * The `status !== undefined && status < 500` guard needs a DEFINED status at or above 500 to
         * be meaningful: with an absent one both halves are false either way, so 401/403/418 and the
         * no-status case together still cannot tell `&&` from `||`, nor a fixed `true` from the real
         * condition. A 503 is the case that does.
         *
         * Collapsing is deliberate — the flavour of a server-side failure is not the visitor's
         * business, and the error page has one 500 screen.
         */
        failNavigationWith(Object.assign(new Error('gateway'), { status: 503 })).then((router) => {
            expect(router.currentRoute.value.params.status).toBe('500');
        }));

    it('treats an error with no status as a 500', () =>
        failNavigationWith(new Error('boom')).then((router) => {
            expect(router.currentRoute.value.name).toBe('Error');
            expect(router.currentRoute.value.params.status).toBe('500');
        }));
});

describe('stale-deploy recovery', () => {
    it('arms Vite’s own preload-error signal as soon as the router module loads', () => {
        /**
         * `stale-deploy.spec.ts` proves the recovery logic itself (exactly one reload, to the
         * failed navigation's own target) against injected fakes — jsdom's `location` cannot be
         * stubbed the same way `Storage` can. What belongs at THIS level is that the router
         * actually wires the listener up, not a second copy of the logic it wires in.
         */
        const addEventListenerSpy = vi.spyOn(globalThis, 'addEventListener');

        return loadRouter().then(() => {
            expect(addEventListenerSpy).toHaveBeenCalledWith(
                'vite:preloadError',
                expect.any(Function)
            );
        });
    });

    it('re-arms the retry once a route lands, but not on the Error redirect', () => {
        const key = 'app:stale-deploy-reloaded';

        return failNavigationWith(Object.assign(new Error('nope'), { status: 500 }))
            .then((router) => {
                expect(router.currentRoute.value.name).toBe('Error');
                sessionStorage.setItem(key, '1');

                return router
                    .push({ name: 'Error', params: { status: '500', message: 'x' } })
                    .then(() => {
                        expect(sessionStorage.getItem(key)).toBe('1');

                        return router.push('/en/notes/published/an-example');
                    });
            })
            .then(() => {
                expect(sessionStorage.getItem(key)).toBeNull();
            });
    });
});

/**
 * Navigation tracing, which `utils/logger.ts` gates on the `router` scope.
 *
 * The logger resolves its level and scopes once at module scope, so the environment has to be
 * stubbed BEFORE the import — which is why these cases load the router themselves rather than
 * reusing `loadRouter`.
 *
 * Both directions are asserted. A trace that never appears when asked for is as wrong as one that
 * appears when it was not, and only the second is visible by accident.
 */
/** Loads a fresh router with the log scopes stubbed BEFORE import, since they are read once there. */
const loadRouterWithDebug = (enabled: boolean) => {
    vi.resetModules();
    vi.stubEnv('DEV', true);
    vi.stubEnv('VITE_APP_LOG_LEVEL', 'debug');
    vi.stubEnv('VITE_APP_LOG_SCOPES', enabled ? 'router' : '');
    return import('@/app/router').then(({ default: router }) =>
        router
            .push('/')
            .then(() => router.isReady())
            .then(() => router)
    );
};

/** Every argument of every recorded call, flattened, so a prefixed message still matches. */
const debugText = (spy: { mock: { calls: unknown[][] } }) =>
    spy.mock.calls.map((call) => call.map(String).join(' ')).join('\n');

describe('router navigation tracing', () => {
    it('logs each navigation when the router scope is on', () => {
        const debugSpy = vi.spyOn(console, 'debug').mockImplementation(() => {});

        return loadRouterWithDebug(true)
            .then((router) => router.push('/en/notes/published/an-example'))
            .then(() => {
                /**
                 * The logger prefixes its own scope, so the assertion is on the whole line rather
                 * than on the first argument.
                 */
                expect(debugText(debugSpy)).toContain('[router]');
                expect(debugText(debugSpy)).toContain('Navigating');
                debugSpy.mockRestore();
            });
    });

    it('stays silent when the router scope is off', () => {
        const debugSpy = vi.spyOn(console, 'debug').mockImplementation(() => {});

        return loadRouterWithDebug(false)
            .then((router) => router.push('/en/notes/published/an-example'))
            .then(() => {
                /**
                 * Scoped to the navigation line rather than asserting console silence outright:
                 * other modules may log on boot, and a blanket assertion would fail for reasons
                 * that say nothing about the router.
                 */
                expect(debugText(debugSpy)).not.toContain('Navigating');
                debugSpy.mockRestore();
            });
    });

    it('reports a navigation failure when the router scope is on', () => {
        const debugSpy = vi.spyOn(console, 'debug').mockImplementation(() => {});

        return loadRouterWithDebug(true)
            .then((router) => {
                enforceRouteAccess.mockImplementationOnce(() => {
                    throw new Error('boom');
                });
                return router.push('/en/notes/published/an-example').catch(() => router);
            })
            .then(() =>
                vi.waitFor(() => {
                    if (!debugText(debugSpy).includes('page error'))
                        throw new Error('no page error trace yet');
                })
            )
            .then(() => {
                expect(debugText(debugSpy)).toContain('page error');
                debugSpy.mockRestore();
            });
    });
});

/**
 * The router's `scrollBehavior`, called as vue-router does on a navigation to `/en/terms` + `hash`.
 *
 * @param hash - The fragment, with its `#`.
 */
const scrollTo = (hash: string) =>
    loadRouter().then((router) => {
        // `scrollBehavior` reads only the path and the hash; the resolved `name` may be null for a path no route holds.
        const to = { ...router.resolve({ path: '/en/terms', hash }), name: undefined };
        const from = router.currentRoute.value;
        // The router sets `scrollBehavior` itself (`app/router/index.ts`), so it is there.
        // eslint-disable-next-line @typescript-eslint/no-deprecated -- see above; the deprecation is the router's own, noted in index.ts
        return router.options.scrollBehavior!(to, from, null);
    });

describe('scrolling to a fragment', () => {
    it('lands on an element a lazy component adds after the route', () => {
        const result = scrollTo('#lazy-item');
        const item = document.createElement('li');
        item.id = 'lazy-item';
        // The router resolves first; the element shows up on a later tick, like a lazy chunk.
        setTimeout(() => document.body.append(item), 20);

        return expect(result).resolves.toMatchObject({ el: '#lazy-item' });
    });

    /**
     * jsdom has no layout, so the page's `scroll-padding-top` reads as empty here and the offset
     * is its fallback; the offset itself is proven in a real browser (the e2e anchor-offset spec).
     */
    it('offsets the anchor by the page scroll padding, `0` when it has none', () => {
        const result = scrollTo('#offset-item');
        const item = document.createElement('li');
        item.id = 'offset-item';
        document.body.append(item);

        return expect(result).resolves.toMatchObject({ el: '#offset-item', top: 0 });
    });
});

/**
 * A password question asked on a notes page, still unanswered.
 *
 * @returns the router standing on that page, the prompt's store and the question's own promise.
 */
const askOnNotes = () =>
    loadRouter().then((router) =>
        Promise.all([
            router.push('/en/notes'),
            import('@/infrastructure/http/reauth-prompt.ts')
        ]).then(([, { useReauthPromptStore }]) => {
            const prompt = useReauthPromptStore();
            return { router, prompt, question: { answered: prompt.requestStepUp() } };
        })
    );

/**
 * The question belongs to the page that asked: moving to another page closes it (the step-up
 * interceptor then says the step was not done), another language or filter does not.
 */
describe('an open password question', () => {
    it('is closed by a change of page', () =>
        askOnNotes().then(({ router, prompt, question }) => {
            const outcome = question.answered.then(
                () => 'answered',
                (error: Error) => error.message
            );
            return router
                .push('/en')
                .then(() => outcome)
                .then((ended) => {
                    expect(ended).toBe('REAUTH_PAGE_CHANGED');
                    expect(prompt.isOpen).toBe(false);
                });
        }));

    it.each([
        ['language', '/it/notes'],
        ['filters', '/en/notes?page=2'],
        ['anchor', '/en/notes#top']
    ])('stays when only the %s changes', (_what, address) =>
        askOnNotes().then(({ router, prompt }) =>
            router.push(address).then(() => {
                expect(router.currentRoute.value.fullPath).toBe(address);
                expect(prompt.isOpen).toBe(true);
            })
        )
    );
});
