/**
 * `tryRestoreAuth` — the guard that asks the session credential to bring a returning visitor's
 * session back, in either mode.
 *
 * It runs on EVERY navigation, before `enforceRouteAccess` reads `isAuth`. Its whole contract is
 * "always resolve, never redirect": a rejection here is a navigation the router aborts, leaving the
 * visitor on a blank page with no error — so each failure path below asserts a resolved promise.
 * What the credential does inside `restore` (the cookie check, the mode, the refresh, the viewer
 * read) is the account module's own spec: `restore` block of `src/modules/account/tests/credential.spec.ts`.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

/** What `restore()` answers in the case at hand. */
const restore = vi.fn<() => Promise<unknown>>();

/** The credential the mocked session registry holds, or none. */
const registered = vi.hoisted(() => ({
    value: undefined as { restore: () => unknown } | undefined
}));

vi.mock('@/infrastructure/session', () => ({
    useSessionStore: () => ({}),
    sessionCredential: () => registered.value
}));
vi.mock('@guebbit/vue-toolkit', () => ({ useNotificationsStore: () => ({ addMessage: vi.fn() }) }));
vi.mock('pinia', () => ({
    storeToRefs: () => ({ isAuth: { value: false } })
}));
vi.mock('@/i18n', () => ({ translate: (key: string) => key }));

import { tryRestoreAuth } from '@/app/guards/authentications';

beforeEach(() => {
    vi.clearAllMocks();
    restore.mockResolvedValue(undefined);
    registered.value = { restore };
});

describe('tryRestoreAuth', () => {
    it('asks the credential to restore on every navigation, not once', () =>
        tryRestoreAuth()
            .then(() => tryRestoreAuth())
            .then(() => {
                expect(restore).toHaveBeenCalledTimes(2);
            }));

    it('resolves and asks for nothing when no module declared a credential', () => {
        registered.value = undefined;

        return expect(tryRestoreAuth()).resolves.toBeUndefined();
    });

    it('resolves rather than rejecting when the restore fails', () => {
        /**
         * Resolving is the assertion. A rejection aborts the navigation, so a failed refresh would
         * strand the visitor instead of showing them the page as a guest.
         */
        restore.mockRejectedValue(new Error('401'));

        return expect(tryRestoreAuth()).resolves.toBeUndefined();
    });

    it('hands the router "proceed" (undefined), never what the restore answered', () => {
        restore.mockResolvedValue({ id: 'u1' });

        return expect(tryRestoreAuth()).resolves.toBeUndefined();
    });
});
