/**
 * @module
 * A write nobody answered may have been done: the client says it does not know, and reads what is
 * on screen again. A read, a cancelled call and the app's own passive calls (a refresh with no
 * answer would loop) say what they always said.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AxiosResponse } from 'axios';
import { onResponseReject } from '@/infrastructure/http/interceptors.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { loadLocale } from '@/i18n';
import { asStub } from '../../../support/stub.ts';

/** The sentence for a write nobody answered. */
const UNKNOWN = 'We got no answer, so we do not know if this was done. Check before you repeat it.';

/** What a failed request can be told apart by. */
interface Failure {
    url?: string;
    status?: number;
    code?: string;
    headers?: Record<string, string>;
}

/** A failed request: no answer at all, or a proxy's bare status. */
const failed = (
    method: string,
    { url = '/notes/1', status, code = 'ERR_NETWORK', headers = {} }: Failure = {}
) =>
    asStub<Parameters<typeof onResponseReject>[0]>({
        code,
        config: { method, url, headers },
        ...(status !== undefined && {
            response: asStub<AxiosResponse>({
                status,
                statusText: 'Bad Gateway',
                headers: {},
                data: '',
                config: {}
            })
        })
    });

/** The message the rejection carries. */
const messageOf = (error: Parameters<typeof onResponseReject>[0]) =>
    onResponseReject(error).catch(
        ({ errors }: { errors: { message: string }[] }) => errors[0].message
    );

/** Spy on the re-read of what is on screen. */
const reread = () => vi.mocked(queryClient.invalidateQueries);

beforeEach(async () => {
    vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue();
    await loadLocale('en');
});

describe('a write with no answer', () => {
    it.each(['post', 'put', 'patch', 'delete'])(
        'says %s may be done, and reads again',
        async (m) => {
            await expect(messageOf(failed(m))).resolves.toBe(UNKNOWN);
            expect(reread()).toHaveBeenCalledTimes(1);
        }
    );

    it('says the same of one that timed out', async () => {
        await expect(messageOf(failed('post', { code: 'ECONNABORTED' }))).resolves.toBe(UNKNOWN);
    });

    it.each([502, 504])('says the same of a proxy’s %i', async (status) => {
        await expect(messageOf(failed('post', { status }))).resolves.toBe(UNKNOWN);
        expect(reread()).toHaveBeenCalledTimes(1);
    });

    it.each([
        ['a read', failed('get')],
        ['a HEAD', failed('head')],
        ['a cancelled call', failed('post', { code: 'ERR_CANCELED' })],
        ['the app’s own passive call', failed('post', { headers: { 'Session-Passive': 'true' } })],
        ['a proxy’s 502 on a read', failed('get', { status: 502 })],
        ['a 500, which is an answer', failed('post', { status: 500 })],
        ['a search sent as POST', failed('post', { url: '/notes/search' })],
        ['a list read by POST', failed('post', { url: '/users/search' })],
        ['a proxy’s 502 on a search', failed('post', { url: '/notes/search', status: 502 })],
        ['a password check', failed('post', { url: '/account/password/check' })]
    ])('leaves %s as it was, and reads nothing again', async (_name, error) => {
        await expect(messageOf(error)).resolves.not.toBe(UNKNOWN);
        expect(reread()).not.toHaveBeenCalled();
    });
});
