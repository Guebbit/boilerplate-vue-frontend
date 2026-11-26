// requires-module: example, users
import { asStub } from '../../../support/stub';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { enforceRouteAccess } from '@/app/guards/authentications';
import type { RouteAccess, RoutePermission } from '@/app/guards/authentications';
import type { RouteLocationNormalized } from 'vue-router';

/** Stub for the toast dispatcher. */
const addMessageMock = vi.fn();

/**
 * The rules the mocked session answers with — a set of `"action subject"` strings rather than a
 * real `Ability`, since what these tests exercise is the guard's own logic, not CASL's.
 */
const held = new Set<string>();

/** The sign-in flag the mocked store answers with. */
const visitorStanding = { isAuth: ref(false) };

vi.mock('@/infrastructure/session', () => ({
    useSessionStore: () => ({
        can: (action: string, subject: string) => held.has(`${action} ${subject}`)
    })
}));

vi.mock('pinia', () => ({
    storeToRefs: () => visitorStanding
}));

vi.mock('@guebbit/vue-toolkit', () => ({
    useNotificationsStore: () => ({
        addMessage: addMessageMock
    })
}));

vi.mock('@/i18n', () => ({
    /**
     * Identity, so the assertions below read the dictionary KEY rather than a translation that
     * would change with the locale.
     */
    translate: (key: string) => key
}));

/** A route carrying just what `enforceRouteAccess` reads off it. */
const route = (access?: RouteAccess, can?: RoutePermission) =>
    asStub<RouteLocationNormalized>({
        fullPath: '/en/target',
        params: { locale: 'en' },
        meta: {
            ...(access ? { access } : {}),
            ...(can ? { can } : {})
        }
    });

/** A minimal router stub — only `hasRoute`, which is all `enforceRouteAccess` reads off it. */
const routerWithLogin = { hasRoute: (name: string) => name === 'Login' };

/** A build with no `account` module: `Login` does not resolve. */
const routerWithoutLogin = { hasRoute: () => false };

describe('enforceRouteAccess', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        visitorStanding.isAuth.value = false;
        held.clear();
    });

    it('lets a permitted navigation through without notifying anything', () => {
        expect(enforceRouteAccess(route(), routerWithLogin)).toBeUndefined();
        expect(addMessageMock).not.toHaveBeenCalled();
    });

    it('sends a guest to login, remembering where they were going', () => {
        const result = enforceRouteAccess(route('auth'), routerWithLogin);

        expect(addMessageMock).toHaveBeenCalledWith('navigation.error-not-logged');
        expect(result).toEqual(
            expect.objectContaining({ name: 'Login', params: { locale: 'en' } })
        );
    });

    it('keeps the blocked path as the login continue target', () => {
        // The point of redirecting rather than 403-ing: logging in must land them where they aimed.
        expect(
            JSON.stringify(enforceRouteAccess(route('auth', ['read', 'User']), routerWithLogin))
        ).toContain('/en/target');
    });

    it('sends a guest to Home when this build has no Login route to resolve', () => {
        // A product shipping no `account` module still must not throw here.
        const result = enforceRouteAccess(route('auth'), routerWithoutLogin);

        expect(addMessageMock).toHaveBeenCalledWith('navigation.error-not-logged');
        expect(result).toEqual({ name: 'Home', params: { locale: 'en' } });
    });

    it('sends an authenticated visitor without the rule home, with no continue target', () => {
        visitorStanding.isAuth.value = true;

        const result = enforceRouteAccess(route('auth', ['read', 'User']), routerWithLogin);

        expect(addMessageMock).toHaveBeenCalledWith('navigation.error-forbidden');
        // Logging in again cannot grant a permission, so offering to continue would loop them.
        expect(result).toEqual({ name: 'Home', params: { locale: 'en' } });
    });

    it('lets a guest into an open route, with no redirect and no toast', () => {
        const result = enforceRouteAccess(route('open', ['ban', 'User']), routerWithLogin);

        expect(result).toBeUndefined();
        expect(addMessageMock).not.toHaveBeenCalled();
    });

    it('sends a signed-in visitor without the rule home from an open route', () => {
        visitorStanding.isAuth.value = true;

        const result = enforceRouteAccess(route('open', ['ban', 'User']), routerWithLogin);

        expect(addMessageMock).toHaveBeenCalledWith('navigation.error-forbidden');
        expect(result).toEqual({ name: 'Home', params: { locale: 'en' } });
    });

    it('sends an authenticated visitor away from a guest-only route', () => {
        visitorStanding.isAuth.value = true;

        const result = enforceRouteAccess(route('guest'), routerWithLogin);

        expect(addMessageMock).toHaveBeenCalledWith('navigation.error-already-logged');
        expect(result).toEqual({ name: 'Home', params: { locale: 'en' } });
    });

    it('lets a visitor holding the rule through', () => {
        visitorStanding.isAuth.value = true;
        held.add('read User');

        expect(
            enforceRouteAccess(route('auth', ['read', 'User']), routerWithLogin)
        ).toBeUndefined();
        expect(addMessageMock).not.toHaveBeenCalled();
    });

    it('turns a customer away from a route that needs the staff action, staff through', () => {
        visitorStanding.isAuth.value = true;
        held.add('read Example');

        expect(enforceRouteAccess(route('auth', ['display', 'Example']), routerWithLogin)).toEqual({
            name: 'Home',
            params: { locale: 'en' }
        });
        expect(addMessageMock).toHaveBeenCalledWith('navigation.error-forbidden');

        held.add('display Example');
        expect(
            enforceRouteAccess(route('auth', ['display', 'Example']), routerWithLogin)
        ).toBeUndefined();
    });

    it('refuses a visitor who holds a different rule on the same subject', () => {
        /**
         * `read` is not `update`, and the guard must not treat one as evidence of the other —
         * the server does not.
         */
        visitorStanding.isAuth.value = true;
        held.add('read User');

        expect(enforceRouteAccess(route('auth', ['update', 'User']), routerWithLogin)).toEqual({
            name: 'Home',
            params: { locale: 'en' }
        });
        expect(addMessageMock).toHaveBeenCalledWith('navigation.error-forbidden');
    });
});
