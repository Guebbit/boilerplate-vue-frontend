/**
 * `orvalMutator`'s request-validation layer (`VITE_VALIDATE_REQUESTS`): the twin of the response
 * one, against a real HTTP server so the whole mutator path runs. It validates and never rewrites —
 * what it proves is that a call site which skipped `toRequestBody` is loud, and that a body which
 * was shaped properly is left exactly as it was.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../../../support/unit/msw-server.ts';
import { createPinia, setActivePinia } from 'pinia';
import { useObservabilityStore } from '@/infrastructure/observability/store.ts';

/** Origin of the stub API. */
const API = 'https://api.test';

/** What the stub endpoint received, so a test can prove the body went out untouched. */
let received: unknown;

/**
 * Loads a fresh `@/infrastructure/http` with the enabled modules' schema rows registered, as
 * `src/main.ts` does at boot — without the rows there is nothing to resolve a body schema from.
 */
const loadHttp = () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_URL', API);
    return Promise.all([
        import('@/infrastructure/http'),
        import('@/infrastructure/http/response-schema-lookup'),
        import('@/kernel/registry'),
        import('@/modules')
    ]).then(
        ([
            httpModule,
            { loadResponseSchemas },
            { collectModuleResponseSchemas },
            { enabledModules }
        ]) =>
            loadResponseSchemas(collectModuleResponseSchemas(enabledModules)).then(() => httpModule)
    );
};

/**
 * Sends a `POST /notes` with `data`, the operation whose body schema (`CreateNoteBody`)
 * refuses `title: ''`.
 *
 * @param data - The body to send.
 */
const postNote = (data: unknown) =>
    loadHttp().then(({ orvalMutator }) => orvalMutator({ url: '/notes', method: 'POST', data }));

beforeEach(() => {
    setActivePinia(createPinia());
    received = undefined;
    server.use(
        http.post(`${API}/notes`, ({ request }) =>
            request.json().then((body) => {
                received = body;
                return HttpResponse.json({});
            })
        )
    );
});

describe('orvalMutator request validation', () => {
    it('is off by default inside Vitest, so a spec may send a partial body', () => {
        return postNote({ title: '', body: 'Hello' }).then(() => {
            expect(received).toEqual({ title: '', body: 'Hello' });
        });
    });

    it('rejects a body the contract refuses, naming the field, before anything is sent', () => {
        vi.stubEnv('VITE_VALIDATE_REQUESTS', 'true');
        return expect(postNote({ title: '', body: 'Hello' })).rejects.toThrow(
            /request body for POST \/notes[\s\S]*title/
        );
    });

    it('sends nothing on a rejected body', () => {
        vi.stubEnv('VITE_VALIDATE_REQUESTS', 'true');
        return postNote({ title: '', body: 'Hello' })
            .catch(() => undefined)
            .then(() => {
                expect(received).toBeUndefined();
            });
    });

    it('sends a conforming body exactly as it was given', () => {
        vi.stubEnv('VITE_VALIDATE_REQUESTS', 'true');
        return postNote({ title: 'A note', body: 'Hello' }).then(() => {
            expect(received).toEqual({ title: 'A note', body: 'Hello' });
        });
    });

    it('never rewrites: a `null` for a field that refuses it is rejected, not repaired', () => {
        vi.stubEnv('VITE_VALIDATE_REQUESTS', 'true');
        return expect(postNote({ title: null, body: 'Hello' })).rejects.toThrow(/title/);
    });

    it('does not validate when VITE_VALIDATE_REQUESTS=false', () => {
        vi.stubEnv('VITE_VALIDATE_REQUESTS', 'false');
        return postNote({ title: '', body: 'Hello' }).then(() => {
            expect(received).toEqual({ title: '', body: 'Hello' });
        });
    });

    it('report-only (PROD): reports to Faro and still sends', () => {
        vi.stubEnv('VITE_VALIDATE_REQUESTS', 'true');
        vi.stubEnv('PROD', true);
        vi.stubEnv('VITE_CONTRACT_THROW', '');
        const captureException = vi.spyOn(useObservabilityStore(), 'captureException');

        return postNote({ title: '', body: 'Hello' }).then(() => {
            expect(received).toEqual({ title: '', body: 'Hello' });
            expect(captureException).toHaveBeenCalledWith(
                expect.objectContaining({
                    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vitest types expect.stringContaining() as any, since it is a placeholder matcher usable against anything
                    message: expect.stringContaining('request body for POST /notes')
                })
            );
        });
    });

    it('PROD + VITE_CONTRACT_THROW (the e2e build): throws like dev and never sends', () => {
        vi.stubEnv('VITE_VALIDATE_REQUESTS', 'true');
        vi.stubEnv('PROD', true);
        vi.stubEnv('VITE_CONTRACT_THROW', 'true');

        return expect(postNote({ title: '', body: 'Hello' })).rejects.toThrow(
            /request body for POST \/notes/
        );
    });

    it('skips a multipart body: the JSON schema of the same route does not describe a FormData', () => {
        vi.stubEnv('VITE_VALIDATE_REQUESTS', 'true');
        server.use(http.post(`${API}/notes`, () => HttpResponse.json({})));
        const form = new FormData();
        form.append('title', 'ann');
        return expect(postNote(form)).resolves.toBeDefined();
    });

    it('fails open for a route absent from the table', () => {
        vi.stubEnv('VITE_VALIDATE_REQUESTS', 'true');
        server.use(http.post(`${API}/nope`, () => HttpResponse.json({ ok: true })));
        return loadHttp().then(({ orvalMutator }) =>
            expect(
                orvalMutator({ url: '/nope', method: 'POST', data: { anything: '' } })
            ).resolves.toEqual({ ok: true })
        );
    });

    it('a bodyless call is never checked', () => {
        vi.stubEnv('VITE_VALIDATE_REQUESTS', 'true');
        server.use(http.get(`${API}/notes`, () => HttpResponse.json({ ok: true })));
        return loadHttp().then(({ orvalMutator }) =>
            expect(orvalMutator({ url: '/notes', method: 'GET' })).resolves.toEqual({ ok: true })
        );
    });
});
