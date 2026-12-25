/**
 * Conditional writes through the real interceptor chain: a read's `ETag` comes back as `If-Match`
 * on the next write, the write's own answer replaces it, an action without a tag forgets it, and a
 * refusal reaches the caller as the API's 412.
 *
 * Against a real HTTP server (MSW's node interceptor) for the same reason `src/modules/<name>/tests/session-refresh.spec.ts`
 * is: what matters is what ARRIVED at the server, and the interceptors' registration order on the
 * shared instance — neither is observable from a stubbed adapter. `etag.spec.ts` covers the same
 * rules on the two interceptors alone.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { installInterceptors } from '../../../support/unit/install-interceptors.ts';
import { http, HttpResponse } from 'msw';
import { server } from '../../../support/unit/msw-server.ts';
import { createPinia, setActivePinia } from 'pinia';
import { aProblem } from '../../../support/unit/fixtures.ts';
import { useSessionStore } from '@/infrastructure/session.ts';

/** Base URL the axios instance is built against; also what the handlers below are mounted on. */
const API = 'https://api.test';

/** The version the server currently holds for `/products/p1`; a case may move it under the client. */
let serverVersion = 100;

/**
 * A read the server holds back: `arrived` settles when the request reaches the server, and the
 * answer goes out when `release` settles. `undefined` answers at once.
 */
let hold:
    | { arrived: PromiseWithResolvers<undefined>; release: PromiseWithResolvers<undefined> }
    | undefined;

/** The people a late answer may belong to. */
const A = { id: 'A', email: 'a@x.test' };

const B = { id: 'B', email: 'b@x.test' };

/** Every `If-Match` a `PATCH /products/p1` arrived with (`undefined` for none), in order. */
let patchIfMatch: (string | undefined)[] = [];

/**
 * The tag for a version, quoted as the API sends it.
 *
 * @param version - The row's version.
 */
const tag = (version: number) => `"${version.toString()}"`;

/** This file's stub endpoints, registered on the shared MSW server before each test. */
const handlers = [
    /** The editor's read: answers the current tag. */
    http.get(`${API}/products/p1`, () => {
        const sent = tag(serverVersion);
        const held = hold;
        if (!held) return HttpResponse.json({ id: 'p1' }, { headers: { ETag: sent } });
        held.arrived.resolve(undefined);
        return held.release.promise.then(() =>
            HttpResponse.json({ id: 'p1' }, { headers: { ETag: sent } })
        );
    }),

    /** The write: runs only on the current tag (or no header), and answers the NEW one. */
    http.patch(`${API}/products/p1`, ({ request }) => {
        const sent = request.headers.get('if-match') ?? undefined;
        patchIfMatch.push(sent);

        if (sent !== undefined && sent !== tag(serverVersion))
            return HttpResponse.json(
                aProblem(412, [{ code: 'PRECONDITION_FAILED', message: 'Precondition failed' }]),
                { status: 412 }
            );

        serverVersion += 100;
        return HttpResponse.json({ id: 'p1' }, { headers: { ETag: tag(serverVersion) } });
    }),

    /** An action: changes the row and answers no tag. */
    http.post(`${API}/products/p1/restore`, () => {
        serverVersion += 100;
        return HttpResponse.json({ id: 'p1' });
    })
];

/**
 * Imports the http plugin fresh, with the API base URL stubbed — the instance and its
 * interceptors (and the tag memory) are built at import time, so each case starts with none.
 */
const loadHttp = () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_URL', API);
    return import('@/infrastructure/http').then((http) => installInterceptors().then(() => http));
};

beforeEach(() => {
    server.use(...handlers);
    setActivePinia(createPinia());
    serverVersion = 100;
    patchIfMatch = [];
    hold = undefined;
});

describe('conditional writes over the wire', () => {
    it('sends the tag the editor read as If-Match on the write', () =>
        loadHttp().then(({ orvalMutator }) =>
            orvalMutator({ url: '/products/p1', method: 'GET' })
                .then(() => orvalMutator({ url: '/products/p1', method: 'PATCH', data: {} }))
                .then(() => {
                    expect(patchIfMatch).toEqual([tag(100)]);
                })
        ));

    it("chains a second edit on the first edit's own answer", () =>
        loadHttp().then(({ orvalMutator }) =>
            orvalMutator({ url: '/products/p1', method: 'GET' })
                .then(() => orvalMutator({ url: '/products/p1', method: 'PATCH', data: {} }))
                .then(() => orvalMutator({ url: '/products/p1', method: 'PATCH', data: {} }))
                .then(() => {
                    expect(patchIfMatch).toEqual([tag(100), tag(200)]);
                })
        ));

    it('writes unconditionally when the resource was never read', () =>
        loadHttp().then(({ orvalMutator }) =>
            orvalMutator({ url: '/products/p1', method: 'PATCH', data: {} }).then(() => {
                expect(patchIfMatch).toEqual([undefined]);
            })
        ));

    it("reaches the caller as the API's 412 when the record moved after it was read", () =>
        loadHttp().then(({ orvalMutator }) =>
            orvalMutator({ url: '/products/p1', method: 'GET' })
                .then(() => {
                    serverVersion = 500;
                })
                .then(() => orvalMutator({ url: '/products/p1', method: 'PATCH', data: {} }))
                .then(
                    () => {
                        throw new Error('the stale write was accepted');
                    },
                    (error: unknown) => {
                        expect(error).toMatchObject({
                            status: 412,
                            errors: [{ code: 'PRECONDITION_FAILED' }]
                        });
                    }
                )
        ));

    it('forgets the tag after an action that answers none, so the next edit is not refused for it', () =>
        loadHttp().then(({ orvalMutator }) =>
            orvalMutator({ url: '/products/p1', method: 'GET' })
                .then(() => orvalMutator({ url: '/products/p1/restore', method: 'POST' }))
                .then(() => orvalMutator({ url: '/products/p1', method: 'PATCH', data: {} }))
                .then(() => {
                    expect(patchIfMatch).toEqual([undefined]);
                })
        ));
});

/**
 * Sends a read as person A and holds its answer back at the server.
 *
 * @param orvalMutator - The freshly loaded transport.
 */
const startHeldRead = (
    orvalMutator: (config: { url: string; method: string }) => Promise<unknown>
) => {
    const gate = {
        arrived: Promise.withResolvers<undefined>(),
        release: Promise.withResolvers<undefined>()
    };
    hold = gate;
    useSessionStore().setViewer(A);
    return {
        read: orvalMutator({ url: '/products/p1', method: 'GET' }),
        arrived: gate.arrived.promise,
        release: () => gate.release.resolve(undefined)
    };
};

/**
 * A read answered after the person who sent it left: its tag is theirs, and handing it to the
 * person now here would earn that person a 412 on a record they never read.
 */
describe('a tag answered after the person changed', () => {
    it('is not kept for the next person: their write goes out with no If-Match', () =>
        loadHttp().then(({ orvalMutator }) => {
            const { read, arrived, release } = startHeldRead(orvalMutator);
            return arrived
                .then(() => {
                    useSessionStore().setViewer(B);
                    release();
                    return read;
                })
                .then(() => orvalMutator({ url: '/products/p1', method: 'PATCH', data: {} }))
                .then(() => {
                    expect(patchIfMatch).toEqual([undefined]);
                });
        }));

    it('is kept when the same person is still here', () =>
        loadHttp().then(({ orvalMutator }) => {
            const { read, arrived, release } = startHeldRead(orvalMutator);
            return arrived
                .then(() => {
                    release();
                    return read;
                })
                .then(() => orvalMutator({ url: '/products/p1', method: 'PATCH', data: {} }))
                .then(() => {
                    expect(patchIfMatch).toEqual([tag(100)]);
                });
        }));
});
