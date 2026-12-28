/**
 * `persistLocalePreference` — `src/modules/account/locale-preference.ts`, the account's `persistLocale`.
 *
 * The write that is not about the session itself, and the reason `AppLanguageSwitcher` does not
 * know what a session is. Every case below is the same claim from a different side: **choosing a
 * language always succeeds, whatever the account endpoint does.**
 *
 * The session store is real — `isAuth` derives from a held session AND a viewer, and stubbing it
 * would test the stub. The held session is the test credential. Only `@api` is mocked, at the network boundary.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import * as schemas from '@api/schemas';
import { contractResponse } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import { anAccount } from '../../../../tests/support/unit/fixtures-account.ts';
import { accountView } from '../../../../tests/support/unit/account-view.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';

// Deliberately untyped: the mock returns case-by-case fixture shapes the generated types refuse.
const updateAccountMock = vi.fn();

const getAccountMock = vi.fn();

vi.mock('@api', () => ({
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return -- deliberately untyped vi.fn(), see above
    updateAccount: (body: { locale: string }) => updateAccountMock(body),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return -- deliberately untyped vi.fn(), see above
    getAccount: () => getAccountMock()
}));

/** The code under test, imported after the mocks are in place. */
const { persistLocalePreference } = await import('../locale-preference.ts');

/** The session store, imported after the mocks are in place. */
const { useSessionStore } = await import('@/infrastructure/session.ts');

/** The profile store, imported after the mocks are in place. */
const { useAccountProfileStore } = await import('../stores/profile.ts');

/** A held session AND a viewer, which is what `isAuth` actually requires. */
const signedIn = () => {
    const store = useSessionStore();
    signInForTest();
    store.setViewer({ id: '1', email: 'a@b.c', role: 'customer' });
    return store;
};

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    updateAccountMock.mockResolvedValue(
        contractResponse(schemas.UpdateAccountResponse, anAccount())
    );
    getAccountMock.mockResolvedValue(
        contractResponse(schemas.GetAccountResponse, accountView(anAccount()))
    );
});

describe('persistLocalePreference', () => {
    it('writes the choice onto a signed-in visitor’s account', () => {
        signedIn();
        return persistLocalePreference('it').then(() => {
            expect(updateAccountMock).toHaveBeenCalledWith({ locale: 'it' });
        });
    });

    /*
     * The rule belongs to the preference, not to the button: a guest has no record to write to, so
     * the call is not made at all — an anonymous `PATCH /account` would answer 401.
     */
    it('does not call the API for a guest', () => {
        return persistLocalePreference('it').then(() => {
            expect(updateAccountMock).not.toHaveBeenCalled();
        });
    });

    /* A session with no viewer is one restored but not yet identified — not signed in. */
    it('does not call the API for a session whose holder is still unknown', () => {
        signInForTest();
        return persistLocalePreference('it').then(() => {
            expect(updateAccountMock).not.toHaveBeenCalled();
        });
    });

    it('resolves rather than rejecting when the write fails', () => {
        updateAccountMock.mockRejectedValue(new Error('account service down'));
        signedIn();
        return expect(persistLocalePreference('it')).resolves.toBeUndefined();
    });

    /*
     * The switcher fires this without awaiting it, so a rejection that escaped would surface as an
     * unhandled rejection on a page that switched language perfectly well.
     */
    it('resolves with nothing on the happy path too, so the caller can ignore it', () => {
        signedIn();
        return expect(persistLocalePreference('en')).resolves.toBeUndefined();
    });

    /* A page that holds the record must show what was just saved. */
    it('reads a held profile again after the save', () => {
        signedIn();
        return useAccountProfileStore()
            .fetchProfile()
            .then(() => persistLocalePreference('it'))
            .then(() => {
                expect(getAccountMock).toHaveBeenCalledTimes(2);
            });
    });

    it('reads nothing when no profile is held', () => {
        signedIn();
        return persistLocalePreference('it').then(() => {
            expect(getAccountMock).not.toHaveBeenCalled();
        });
    });

    it('reads nothing again when the save failed', () => {
        updateAccountMock.mockRejectedValue(new Error('account service down'));
        signedIn();
        return useAccountProfileStore()
            .fetchProfile()
            .then(() => persistLocalePreference('it'))
            .then(() => {
                expect(getAccountMock).toHaveBeenCalledTimes(1);
            });
    });

    it('resolves though the profile could not be read again', () => {
        signedIn();
        return useAccountProfileStore()
            .fetchProfile()
            .then(() => {
                getAccountMock.mockRejectedValue(new Error('account service down'));
                return expect(persistLocalePreference('it')).resolves.toBeUndefined();
            });
    });
});
