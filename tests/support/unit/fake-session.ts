/**
 * @module
 * Signing a test in and out without the module that owns the sign-in. The core's `isAuth` is
 * `hasSession && viewer`; `hasSession` answers to whichever `SessionCredential` is registered, so a
 * spec outside `account` registers a fake one instead of poking a token into a store it does not
 * depend on.
 *
 * Imports only `@/infrastructure/session`, which imports no `@api`: the setup file imports this one,
 * and a spec's hoisted `vi.mock('@api')` can still bind.
 */
import {
    registerSessionCredential,
    useSessionStore,
    type SessionCredential
} from '@/infrastructure/session.ts';

/**
 * A credential that holds a session and does nothing else.
 */
const FAKE_CREDENTIAL: SessionCredential = {
    authorize: () => {},
    authorizeFetch: () => {},
    hasSession: () => true,
    restore: () => Promise.resolve(),
    onUnauthorized: (error) => Promise.reject(error),
    noteActivity: () => {}
};

/**
 * The credential `wireModulesIntoCore` registered for this file, restored after every test.
 */
let wiredCredential: SessionCredential | undefined;

/**
 * Registers the credential a spec file wired, and remembers it for the reset after each test.
 *
 * @param credential - what the enabled modules declared, or `undefined` for none
 */
export const wireSessionCredential = (credential?: SessionCredential): void => {
    wiredCredential = credential;
    registerSessionCredential(credential);
};

/**
 * Puts the file's wired credential back, so one test's sign-in or sign-out never reaches the next.
 * A file that never wired gets none.
 */
export const restoreWiredCredential = (): void => {
    registerSessionCredential(wiredCredential);
};

/**
 * Makes the app hold a session, the way a login would. The viewer is the spec's own to set.
 *
 * @param overrides - members to answer differently from the do-nothing default, for a spec that
 *  asserts the shell delegates to the credential (the bearer header, a 401)
 */
export const signInForTest = (overrides: Partial<SessionCredential> = {}): void => {
    registerSessionCredential({ ...FAKE_CREDENTIAL, ...overrides });
};

/**
 * Ends the session as the core sees it: no credential, and the viewer forgotten with its rules. The
 * two halves of a sign-out the core can see.
 */
export const signOutForTest = (): void => {
    registerSessionCredential(undefined);
    useSessionStore().setViewer();
};
