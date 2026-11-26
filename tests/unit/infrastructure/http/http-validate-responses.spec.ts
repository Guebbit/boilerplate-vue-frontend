// requires-module: account
/**
 * `orvalMutator`'s contract-validation layer (`VITE_VALIDATE_RESPONSES`), tested against a real
 * HTTP server the same way `session-refresh.spec.ts` tests the refresh flow — a stubbed axios
 * adapter wouldn't exercise the interceptor chain the mutator actually runs through.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { installInterceptors } from '../../../support/unit/install-interceptors.ts';
import { http, HttpResponse } from 'msw';
import { server } from '../../../support/unit/msw-server.ts';
import { z } from 'zod';
import { createPinia, setActivePinia } from 'pinia';
import { useObservabilityStore } from '@/infrastructure/observability/store.ts';
import { accountView } from '../../../support/unit/account-view.ts';

/** Origin of the stub API. */
const API = 'http://api.test';

/**
 * Load a fresh `@/infrastructure/http` and wire the enabled modules' response schemas into it, exactly as
 * `src/main.ts` does at boot.
 *
 * The registration is not optional dressing. Every domain row — `/account` included — lives in
 * `src/modules/<name>/response-schemas.ts` now, and `vi.resetModules()` gives each test a brand new
 * `responseSchemaMap` holding only the handful of core rows. Skip the wiring and
 * `resolveResponseSchema` returns `undefined`, validation quietly no-ops, and the two tests that
 * assert a *throw* fail — which is how this helper earned its existence.
 */
const loadHttp = () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_URL', API);
    return Promise.all([
        import('@/infrastructure/http'),
        import('@/infrastructure/http/response-schema-map'),
        import('@/kernel/registry'),
        import('@/modules')
    ]).then(
        ([
            httpModule,
            { loadResponseSchemas },
            { collectModuleResponseSchemas },
            { enabledModules }
        ]) =>
            /**
             * Awaited: the rows load lazily now, so every test below must wait for
             * them to be in place before it fires a request, exactly like `wireModulesIntoCore`
             * waits when a spec actually stubs `VITE_VALIDATE_RESPONSES`.
             */
            loadResponseSchemas(collectModuleResponseSchemas(enabledModules))
                .then(installInterceptors)
                .then(() => httpModule)
    );
};

beforeEach(() => {
    setActivePinia(createPinia());
});

describe('orvalMutator contract validation', () => {
    it('is off by default inside Vitest, even though DEV is true (MODE is "test")', () => {
        /**
         * A response that violates GetAccountResponse (missing required `email`) — if
         * validation ran, this would throw.
         */
        server.use(http.get(`${API}/account`, () => HttpResponse.json({ id: '1' })));
        return loadHttp().then(({ orvalMutator }) =>
            expect(orvalMutator({ url: '/account', method: 'GET' })).resolves.toMatchObject({
                id: '1'
            })
        );
    });

    it('is ON by default outside Vitest — a production build validates too (MODE decides)', () => {
        /**
         * Same violating response as above; with MODE stubbed away from 'test' and no flag set,
         * the default must validate — this is what lets the stores trust the body.
         */
        server.use(http.get(`${API}/account`, () => HttpResponse.json({ id: '1' })));
        vi.stubEnv('MODE', 'production');
        return loadHttp().then(({ orvalMutator }) =>
            expect(orvalMutator({ url: '/account', method: 'GET' })).rejects.toMatchObject({
                errors: [{ code: 'CONTRACT_MISMATCH' }]
            })
        );
    });

    /**
     * A refusal arrives as `application/problem+json` (RFC 9457). The request must say it accepts
     * that type, and the body must reach the caller as the parsed problem, not as a string.
     */
    it('asks for problem+json and rejects with the parsed problem a server sends', () => {
        let accept: string | null = null;
        server.use(
            http.get(`${API}/account`, ({ request }) => {
                accept = request.headers.get('accept');
                return new HttpResponse(
                    JSON.stringify({
                        type: 'about:blank',
                        title: 'Not Found',
                        status: 404,
                        detail: 'No such account',
                        errors: [{ code: 'NOT_FOUND', message: 'No such account' }]
                    }),
                    { status: 404, headers: { 'content-type': 'application/problem+json' } }
                );
            })
        );
        return loadHttp()
            .then(({ orvalMutator }) =>
                expect(orvalMutator({ url: '/account', method: 'GET' })).rejects.toMatchObject({
                    status: 404,
                    detail: 'No such account',
                    errors: [{ code: 'NOT_FOUND', message: 'No such account' }]
                })
            )
            .then(() => {
                expect(accept).toContain('application/problem+json');
            });
    });

    it('recognises a refusal to a text request, which axios hands over unparsed', () => {
        server.use(
            http.get(
                `${API}/orders/export`,
                () =>
                    new HttpResponse(
                        JSON.stringify({
                            type: 'about:blank',
                            title: 'Unprocessable Content',
                            status: 422,
                            detail: 'Too many rows',
                            errors: [{ code: 'ORDER_EXPORT_TOO_LARGE', message: 'Too many rows' }]
                        }),
                        { status: 422, headers: { 'content-type': 'application/problem+json' } }
                    )
            )
        );
        return loadHttp().then(({ orvalMutator }) =>
            expect(
                orvalMutator({ url: '/orders/export', method: 'GET', responseType: 'text' })
            ).rejects.toMatchObject({
                status: 422,
                errors: [{ code: 'ORDER_EXPORT_TOO_LARGE' }]
            })
        );
    });

    it('resolves a 204 to undefined instead of failing its contract check', () => {
        server.use(
            http.post(`${API}/analytics/events`, () => new HttpResponse(null, { status: 204 }))
        );
        vi.stubEnv('VITE_VALIDATE_RESPONSES', 'true');
        return loadHttp().then(({ orvalMutator }) =>
            expect(
                orvalMutator({ url: '/analytics/events', method: 'POST', data: {} })
            ).resolves.toBeUndefined()
        );
    });

    it('resolves a bodiless 202 to undefined instead of failing its contract check', () => {
        server.use(
            http.post(`${API}/analytics/events`, () => new HttpResponse(null, { status: 202 }))
        );
        vi.stubEnv('VITE_VALIDATE_RESPONSES', 'true');
        return loadHttp().then(({ orvalMutator }) =>
            expect(
                orvalMutator({ url: '/analytics/events', method: 'POST', data: {} })
            ).resolves.toBeUndefined()
        );
    });

    it('does not validate a file download asked for as a blob', () => {
        server.use(http.get(`${API}/account`, () => HttpResponse.json({ not: 'an account' })));
        vi.stubEnv('VITE_VALIDATE_RESPONSES', 'true');
        return loadHttp().then(({ orvalMutator }) =>
            expect(
                orvalMutator({ url: '/account', method: 'GET', responseType: 'blob' })
            ).resolves.toBeDefined()
        );
    });

    it('resolves normally when VITE_VALIDATE_RESPONSES=true and the response satisfies its schema', () => {
        server.use(
            http.get(`${API}/account`, () =>
                HttpResponse.json(accountView({ id: '1', email: 'a@b.com', username: 'alice' }))
            )
        );
        vi.stubEnv('VITE_VALIDATE_RESPONSES', 'true');
        return loadHttp().then(({ orvalMutator }) =>
            expect(orvalMutator({ url: '/account', method: 'GET' })).resolves.toMatchObject({
                id: '1',
                email: 'a@b.com',
                username: 'alice'
            })
        );
    });

    /**
     * a contract mismatch is this deployment's own defect, never something a shopper can
     * act on — the rejection a call site sees is the same generic envelope every unreadable
     * failure gets, never the raw "[contract] ... does not match the OpenAPI schema" diagnostic.
     */
    it('rejects with a generic envelope, not the raw diagnostic, when a required field is missing', () => {
        server.use(http.get(`${API}/account`, () => HttpResponse.json({ id: '1' })));
        vi.stubEnv('VITE_VALIDATE_RESPONSES', 'true');
        return loadHttp().then(({ orvalMutator }) =>
            expect(orvalMutator({ url: '/account', method: 'GET' })).rejects.toMatchObject({
                type: 'about:blank',
                status: 0,
                errors: [{ code: 'CONTRACT_MISMATCH' }]
            })
        );
    });

    it('rejects with the same generic envelope for an undeclared field (strict schema)', () => {
        server.use(
            http.get(`${API}/account`, () =>
                HttpResponse.json({
                    id: '1',
                    email: 'a@b.com',
                    username: 'alice',
                    /**
                     * Not part of the OpenAPI schema — the exact class of bug (over-serialization)
                     * this validation exists to catch.
                     */
                    passwordHash: 'should-never-be-serialized'
                })
            )
        );
        vi.stubEnv('VITE_VALIDATE_RESPONSES', 'true');
        return loadHttp().then(({ orvalMutator }) =>
            expect(orvalMutator({ url: '/account', method: 'GET' })).rejects.toMatchObject({
                errors: [{ code: 'CONTRACT_MISMATCH' }]
            })
        );
    });

    it('reports the full field-level diagnostic to Faro, separate from what the call site sees', () => {
        server.use(http.get(`${API}/account`, () => HttpResponse.json({ id: '1' })));
        vi.stubEnv('VITE_VALIDATE_RESPONSES', 'true');
        const captureException = vi.spyOn(useObservabilityStore(), 'captureException');

        return loadHttp()
            .then(({ orvalMutator }) =>
                orvalMutator({ url: '/account', method: 'GET' }).catch(() => undefined)
            )
            .then(() => {
                expect(captureException).toHaveBeenCalledWith(
                    expect.objectContaining({
                        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vitest types expect.stringContaining() as any, since it is a placeholder matcher usable against anything
                        message: expect.stringContaining(
                            '[contract] response for GET /account does not match the OpenAPI schema'
                        )
                    })
                );
            });
    });

    it('never validates when VITE_VALIDATE_RESPONSES=false, even for a non-conformant response', () => {
        server.use(http.get(`${API}/account`, () => HttpResponse.json({ id: '1' })));
        vi.stubEnv('VITE_VALIDATE_RESPONSES', 'false');
        return loadHttp().then(({ orvalMutator }) =>
            expect(orvalMutator({ url: '/account', method: 'GET' })).resolves.toMatchObject({
                id: '1'
            })
        );
    });

    it('report-only (PROD): strips an undeclared field and resolves instead of rejecting', () => {
        server.use(
            http.get(`${API}/account`, () =>
                HttpResponse.json({
                    id: '1',
                    email: 'a@b.com',
                    username: 'alice',
                    passwordHash: 'should-never-be-serialized'
                })
            )
        );
        vi.stubEnv('VITE_VALIDATE_RESPONSES', 'true');
        vi.stubEnv('PROD', true);
        vi.stubEnv('VITE_CONTRACT_THROW', '');
        return loadHttp().then(({ orvalMutator }) =>
            expect(orvalMutator({ url: '/account', method: 'GET' })).resolves.toMatchObject({
                id: '1',
                email: 'a@b.com',
                username: 'alice'
            })
        );
    });

    it('PROD + VITE_CONTRACT_THROW (the e2e build): rejects, does not strip, and logs the diagnostic', () => {
        server.use(
            http.get(`${API}/account`, () =>
                HttpResponse.json({
                    id: '1',
                    email: 'a@b.com',
                    username: 'alice',
                    passwordHash: 'should-never-be-serialized'
                })
            )
        );
        vi.stubEnv('VITE_VALIDATE_RESPONSES', 'true');
        vi.stubEnv('PROD', true);
        vi.stubEnv('VITE_CONTRACT_THROW', 'true');

        return Promise.all([loadHttp(), import('@/infrastructure/utils/logger.ts')]).then(
            ([{ orvalMutator }, { logger }]) => {
                const logged = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
                return expect(orvalMutator({ url: '/account', method: 'GET' }))
                    .rejects.toMatchObject({ errors: [{ code: 'CONTRACT_MISMATCH' }] })
                    .then(() => {
                        expect(logged).toHaveBeenCalledWith(
                            expect.stringContaining('response for GET /account does not match')
                        );
                    });
            }
        );
    });

    it('report-only (PROD): a union answer is never stripped, so an undeclared field fails strictly and still resolves', () => {
        server.use(http.get(`${API}/either`, () => HttpResponse.json({ a: 1, extra: true })));
        vi.stubEnv('VITE_VALIDATE_RESPONSES', 'true');
        vi.stubEnv('PROD', true);
        vi.stubEnv('VITE_CONTRACT_THROW', '');
        const captureException = vi.spyOn(useObservabilityStore(), 'captureException');

        return loadHttp()
            .then(async ({ orvalMutator }) => {
                const { registerResponseSchemas } =
                    await import('@/infrastructure/http/response-schema-map');
                registerResponseSchemas([
                    {
                        method: 'GET',
                        pattern: /^\/either$/,
                        schema: z.union([
                            z.strictObject({ a: z.number() }),
                            z.strictObject({ b: z.number() })
                        ])
                    }
                ]);
                return orvalMutator({ url: '/either', method: 'GET' });
            })
            .then((answer) => {
                // A strippable (object) schema would have dropped `extra` and reported nothing.
                expect(answer).toMatchObject({ a: 1, extra: true });
                expect(captureException).toHaveBeenCalledOnce();
            });
    });

    it('report-only (PROD): a genuinely missing field still reports to Faro but resolves', () => {
        server.use(http.get(`${API}/account`, () => HttpResponse.json({ id: '1' })));
        vi.stubEnv('VITE_VALIDATE_RESPONSES', 'true');
        vi.stubEnv('PROD', true);
        vi.stubEnv('VITE_CONTRACT_THROW', '');
        const captureException = vi.spyOn(useObservabilityStore(), 'captureException');

        return loadHttp()
            .then(({ orvalMutator }) =>
                expect(orvalMutator({ url: '/account', method: 'GET' })).resolves.toMatchObject({
                    id: '1'
                })
            )
            .then(() => {
                expect(captureException).toHaveBeenCalledWith(
                    expect.objectContaining({
                        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vitest types expect.stringContaining() as any, since it is a placeholder matcher usable against anything
                        message: expect.stringContaining('does not match the OpenAPI schema')
                    })
                );
            });
    });

    it('fails open (warns, does not throw) for a route absent from the schema map', () => {
        server.use(
            http.get(`${API}/not-a-real-route`, () => HttpResponse.json({ anything: 'goes' }))
        );
        vi.stubEnv('VITE_VALIDATE_RESPONSES', 'true');
        const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {
            /* no-op */
        });
        return loadHttp()
            .then(({ orvalMutator }) =>
                expect(
                    orvalMutator({ url: '/not-a-real-route', method: 'GET' })
                ).resolves.toMatchObject({ anything: 'goes' })
            )
            .then(() => {
                expect(warnSpy).toHaveBeenCalledWith(
                    expect.stringContaining('no response schema mapped for GET /not-a-real-route')
                );
                warnSpy.mockRestore();
            });
    });

    /**
     * The regression `resilience.cy.ts` caught: a request that lands before the lazy schema
     * chunk resolves reads as "unmapped" too, for a route that DOES have a row —
     * the table is just still empty. Unlike a genuinely unmapped route, that must stay quiet.
     */
    it('stays quiet for a mapped route before the schema table is ready', () => {
        server.use(http.get(`${API}/locales`, () => HttpResponse.json({ languages: ['en'] })));
        vi.stubEnv('VITE_VALIDATE_RESPONSES', 'true');
        const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {
            /* no-op */
        });

        vi.resetModules();
        vi.stubEnv('VITE_API_URL', API);
        return Promise.all([
            import('@/infrastructure/http'),
            import('@/infrastructure/http/response-schema-map'),
            import('@/kernel/registry'),
            import('@/modules'),
            installInterceptors()
        ]).then(
            ([
                { orvalMutator },
                { loadResponseSchemas },
                { collectModuleResponseSchemas },
                { enabledModules }
            ]) => {
                /**
                 * The request goes out before the schema table is installed, and finishes before
                 * it is: `isResponseSchemaTableLoading()` is "not ready yet", which is exactly the
                 * window `main.ts` leaves after mount. Starting the load first and racing it
                 * would depend on how fast the mocked answer arrives.
                 */
                return orvalMutator({ url: '/locales', method: 'GET' })
                    .then((response) => {
                        expect(response).toMatchObject({ languages: ['en'] });
                        expect(warnSpy).not.toHaveBeenCalled();
                    })
                    .finally(() =>
                        loadResponseSchemas(collectModuleResponseSchemas(enabledModules)).then(() =>
                            warnSpy.mockRestore()
                        )
                    );
            }
        );
    });
});
