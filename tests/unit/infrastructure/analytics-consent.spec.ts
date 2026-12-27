/**
 * @module
 * The guest consent store: the three states, the cookie round-trip (`@guebbit/js-toolkit`'s
 * `setCookie`/`getCookie`, already a dependency — see the module's own doc for why no new one was
 * added), and the build-time flag that gates the whole feature.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { setCookie, deleteCookie } from '@guebbit/js-toolkit';

/** Every cookie jsdom currently holds, as a plain map — same helper as `src/modules/<name>/tests/credential.spec.ts`'s own. */
const cookieJar = () =>
    Object.fromEntries(
        document.cookie
            .split('; ')
            .filter(Boolean)
            .map((pair) => pair.split('=') as [string, string])
    );

/** The store and flag under test, imported after the mocks are in place. */
const { useAnalyticsConsentStore, isAnalyticsConsentEnabled } =
    await import('@/infrastructure/analytics-consent.ts');

beforeEach(() => {
    /**
     * jsdom keeps `document.cookie` for the whole file, not per test — cleared through the same
     * toolkit function the store itself uses, like production code, rather than a raw assignment.
     */
    deleteCookie('analyticsConsent');
    setActivePinia(createPinia());
});

describe('useAnalyticsConsentStore', () => {
    it('starts unknown with no cookie on record', () => {
        expect(useAnalyticsConsentStore().choice).toBe('unknown');
    });

    it('grant() records granted, in state and in the cookie', () => {
        useAnalyticsConsentStore().grant();

        expect(useAnalyticsConsentStore().choice).toBe('granted');
        expect(cookieJar().analyticsConsent).toBe('granted');
    });

    it('deny() records denied, in state and in the cookie', () => {
        useAnalyticsConsentStore().deny();

        expect(useAnalyticsConsentStore().choice).toBe('denied');
        expect(cookieJar().analyticsConsent).toBe('denied');
    });

    it('a fresh store instance restores the choice from the cookie', () => {
        useAnalyticsConsentStore().grant();

        setActivePinia(createPinia());

        expect(useAnalyticsConsentStore().choice).toBe('granted');
    });

    it('an unrecognised cookie value reads as unknown', () => {
        setCookie('analyticsConsent', 'garbled', { path: '/' });

        expect(useAnalyticsConsentStore().choice).toBe('unknown');
    });
});

describe('promptOpen, reopen and the Umami tracker', () => {
    beforeEach(() => {
        vi.stubEnv('VITE_UMAMI_WEBSITE_ID', 'site-1');
        vi.stubEnv('VITE_UMAMI_SRC', 'https://umami.example.com/script.js');
        localStorage.clear();
        document.head.replaceChildren();
    });

    it('prompts while unknown, stops once answered, and prompts again after reopen()', () => {
        const store = useAnalyticsConsentStore();
        expect(store.promptOpen).toBe(true);

        store.deny();
        expect(store.promptOpen).toBe(false);

        store.reopen();
        expect(store.promptOpen).toBe(true);

        store.grant();
        expect(store.promptOpen).toBe(false);
    });

    it('stays closed while the account holds an answer and the cookie is unknown', () => {
        const store = useAnalyticsConsentStore();
        store.setAccountChoice(false);

        expect(store.choice).toBe('unknown');
        expect(store.effective).toBe('denied');
        expect(store.promptOpen).toBe(false);
    });

    it('opens while neither the account nor the cookie holds an answer', () => {
        const store = useAnalyticsConsentStore();
        store.setAccountChoice(true);
        store.setAccountChoice(undefined);

        expect(store.promptOpen).toBe(true);
    });

    it('opens after reopen() even with an account answer', () => {
        const store = useAnalyticsConsentStore();
        store.setAccountChoice(true);
        store.reopen();

        expect(store.promptOpen).toBe(true);
    });

    it('the account answer outranks a cookie one, for the tracker too', () => {
        const store = useAnalyticsConsentStore();
        store.grant();
        store.setAccountChoice(false);
        store.syncTracker();

        expect(store.effective).toBe('denied');
        expect(localStorage.getItem('umami.disabled')).toBe('1');
    });

    it('loads no tracker before the visitor answers', () => {
        useAnalyticsConsentStore().syncTracker();

        expect(document.querySelector('script[data-website-id]')).toBeNull();
        expect(localStorage.getItem('umami.disabled')).toBe('1');
    });

    it('loads the tracker only after grant()', () => {
        useAnalyticsConsentStore().grant();

        expect(document.querySelector('script[data-website-id="site-1"]')).not.toBeNull();
        expect(localStorage.getItem('umami.disabled')).toBeNull();
    });

    it('a later deny() silences the tracker through umami.disabled', () => {
        const store = useAnalyticsConsentStore();
        store.grant();
        store.deny();

        expect(localStorage.getItem('umami.disabled')).toBe('1');
    });

    it('syncTracker() on a fresh load honours a stored grant', () => {
        useAnalyticsConsentStore().grant();
        document.head.replaceChildren();
        setActivePinia(createPinia());

        useAnalyticsConsentStore().syncTracker();

        expect(document.querySelector('script[data-website-id="site-1"]')).not.toBeNull();
    });

    it('loads the tracker for a visitor never asked when VITE_UMAMI_REQUIRE_CONSENT is false', () => {
        vi.stubEnv('VITE_UMAMI_REQUIRE_CONSENT', 'false');

        const store = useAnalyticsConsentStore();
        store.syncTracker();

        expect(store.effectiveAnswer).toBeUndefined();
        expect(document.querySelector('script[data-website-id="site-1"]')).not.toBeNull();
    });

    it('keeps the tracker off after a no, also when VITE_UMAMI_REQUIRE_CONSENT is false', () => {
        vi.stubEnv('VITE_UMAMI_REQUIRE_CONSENT', 'false');
        const store = useAnalyticsConsentStore();

        store.deny();

        expect(store.effectiveAnswer).toBe(false);
        expect(document.querySelector('script[data-website-id="site-1"]')).toBeNull();
        expect(localStorage.getItem('umami.disabled')).toBe('1');
    });
});

/** A browser whose own answer is yes, then an account that says no. */
const atOdds = () => {
    const store = useAnalyticsConsentStore();
    store.grant();
    store.setAccountChoice(false);
    return store;
};

describe('the account says no and this browser still says yes', () => {
    it.each([
        { account: false, browser: 'granted', expected: true },
        { account: false, browser: 'denied', expected: false },
        { account: false, browser: undefined, expected: false },
        { account: true, browser: 'granted', expected: false },
        { account: 'unanswered', browser: 'granted', expected: false },
        { account: undefined, browser: 'granted', expected: false }
    ] as const)(
        'account $account and browser $browser: said is $expected',
        ({ account, browser, expected }) => {
            if (browser) setCookie('analyticsConsent', browser, { path: '/' });
            const store = useAnalyticsConsentStore();
            store.setAccountChoice(account);

            expect(store.browserDisagrees).toBe(expected);
            expect(store.disagreementOpen).toBe(expected);
        }
    );

    it('"Say no here too" writes the browser only, never through deny()', () => {
        const store = atOdds();
        const actions: string[] = [];
        store.$onAction(({ name }) => {
            actions.push(name);
        });

        store.denyBrowserToo();

        expect(cookieJar().analyticsConsent).toBe('denied');
        expect(store.choice).toBe('denied');
        expect(store.browserDisagrees).toBe(false);
        expect(store.disagreementOpen).toBe(false);
        // A tier's profile store saves what `deny()` says to the account: this answer is not for it.
        expect(actions).toEqual(['denyBrowserToo']);
    });

    it('"Leave it" keeps the yes and closes the line until the page is loaded again', () => {
        const store = atOdds();

        store.keepBrowserYes();

        expect(cookieJar().analyticsConsent).toBe('granted');
        expect(store.disagreementOpen).toBe(false);
        // The profile's line stays: it sits by the switch, where nothing has to be closed.
        expect(store.browserDisagrees).toBe(true);

        setActivePinia(createPinia());
        const reloaded = useAnalyticsConsentStore();
        reloaded.setAccountChoice(false);
        expect(reloaded.disagreementOpen).toBe(true);
    });
});

describe('an account that was read and holds no answer', () => {
    it('asks again about a browser yes, for the account', () => {
        const store = useAnalyticsConsentStore();
        store.grant();

        store.setAccountChoice('unanswered');

        expect(store.effective).toBe('unknown');
        expect(store.promptOpen).toBe(true);
        expect(store.accountRead).toBe(true);
    });

    it('respects a browser no and asks nothing', () => {
        const store = useAnalyticsConsentStore();
        store.deny();

        store.setAccountChoice('unanswered');

        expect(store.effective).toBe('denied');
        expect(store.promptOpen).toBe(false);
    });

    it('is not an account answer while signed out or not read yet', () => {
        const store = useAnalyticsConsentStore();
        expect(store.accountRead).toBe(false);

        store.setAccountChoice(true);
        expect(store.accountRead).toBe(true);

        store.setAccountChoice(undefined);
        expect(store.accountRead).toBe(false);
    });
});

/** The observability store the consent store drives, with its Faro switch spied. */
const spiedObservability = async () => {
    const { useObservabilityStore } = await import('@/infrastructure/observability/store.ts');
    const observability = useObservabilityStore();
    return vi.spyOn(observability, 'setFaroConsent');
};

describe('syncTracker while a signed-in account answer is still on its way', () => {
    beforeEach(() => {
        vi.stubEnv('VITE_UMAMI_WEBSITE_ID', 'site-1');
        vi.stubEnv('VITE_UMAMI_SRC', 'https://umami.example.com/script.js');
        localStorage.clear();
        document.head.replaceChildren();
    });

    afterEach(() => {
        setCookie('__Host-isAuth', '', { days: -1, path: '/', secure: true });
    });

    it('starts no tracker from a stale guest grant when the __Host-isAuth hint cookie is present', async () => {
        const store = useAnalyticsConsentStore();
        store.grant();
        document.head.replaceChildren();
        localStorage.clear();
        setCookie('__Host-isAuth', 'true', { path: '/', secure: true });
        setActivePinia(createPinia());
        const setFaroConsent = await spiedObservability();

        useAnalyticsConsentStore().syncTracker();

        expect(setFaroConsent).toHaveBeenCalledWith(false);
        expect(setFaroConsent).not.toHaveBeenCalledWith(true);
        expect(document.querySelector('script[data-website-id="site-1"]')).toBeNull();
        expect(localStorage.getItem('umami.disabled')).toBe('1');
    });

    it('holds Umami back while the answer is on its way, also when VITE_UMAMI_REQUIRE_CONSENT is false', () => {
        vi.stubEnv('VITE_UMAMI_REQUIRE_CONSENT', 'false');
        setCookie('__Host-isAuth', 'true', { path: '/', secure: true });
        setActivePinia(createPinia());

        useAnalyticsConsentStore().syncTracker();

        expect(document.querySelector('script[data-website-id="site-1"]')).toBeNull();
        expect(localStorage.getItem('umami.disabled')).toBe('1');
    });

    it('follows the account once the profile has pushed its answer', async () => {
        setCookie('__Host-isAuth', 'true', { path: '/', secure: true });
        setActivePinia(createPinia());
        const setFaroConsent = await spiedObservability();
        const store = useAnalyticsConsentStore();

        store.setAccountChoice(true);
        store.syncTracker();

        expect(setFaroConsent).toHaveBeenCalledWith(true);
        expect(document.querySelector('script[data-website-id="site-1"]')).not.toBeNull();
    });

    it('stops waiting once the account is read, with no answer on it', () => {
        vi.stubEnv('VITE_UMAMI_REQUIRE_CONSENT', 'false');
        setCookie('__Host-isAuth', 'true', { path: '/', secure: true });
        setActivePinia(createPinia());
        const store = useAnalyticsConsentStore();

        store.setAccountChoice('unanswered');
        store.syncTracker();

        expect(store.effectiveAnswer).toBeUndefined();
        // Never asked, on a site that measures those: the tracker is no longer held back.
        expect(document.querySelector('script[data-website-id="site-1"]')).not.toBeNull();
    });

    it('is unchanged for a guest: the cookie answer applies at once', async () => {
        const store = useAnalyticsConsentStore();
        store.grant();
        setActivePinia(createPinia());
        const setFaroConsent = await spiedObservability();

        useAnalyticsConsentStore().syncTracker();

        expect(setFaroConsent).toHaveBeenCalledWith(true);
    });
});

/** The store's send, spied so a spec can count what would have reached Umami. */
const trackUmamiEvent = async () => {
    const { useObservabilityStore } = await import('@/infrastructure/observability/store.ts');
    return vi.spyOn(useObservabilityStore(), 'trackUmamiEvent').mockImplementation(() => undefined);
};

describe('trackBrowsing', () => {
    beforeEach(() => {
        vi.stubEnv('VITE_UMAMI_WEBSITE_ID', 'site-1');
        vi.stubEnv('VITE_UMAMI_SRC', 'https://umami.example.com/script.js');
    });

    it('sends nothing before the visitor answers', async () => {
        const track = await trackUmamiEvent();
        useAnalyticsConsentStore().trackBrowsing('products_searched');

        expect(track).not.toHaveBeenCalled();
    });

    it('sends nothing after a denial', async () => {
        const track = await trackUmamiEvent();
        const store = useAnalyticsConsentStore();
        store.deny();
        store.trackBrowsing('products_searched');

        expect(track).not.toHaveBeenCalled();
    });

    it('does not replay an event from before consent once it is granted', async () => {
        const track = await trackUmamiEvent();
        const store = useAnalyticsConsentStore();
        store.trackBrowsing('products_searched');
        store.grant();

        expect(track).not.toHaveBeenCalled();
    });

    it('sends the event, with its data, once the visitor has granted', async () => {
        const track = await trackUmamiEvent();
        const store = useAnalyticsConsentStore();
        store.grant();
        store.trackBrowsing('products_searched', { page: 1 });

        expect(track).toHaveBeenCalledExactlyOnceWith('products_searched', { page: 1 });
    });

    it('stops sending after a withdrawal', async () => {
        const track = await trackUmamiEvent();
        const store = useAnalyticsConsentStore();
        store.grant();
        store.deny();
        store.trackBrowsing('products_searched');

        expect(track).not.toHaveBeenCalled();
    });
});

describe('isAnalyticsConsentEnabled', () => {
    it('is off while neither Umami nor Faro is configured', () => {
        vi.stubEnv('VITE_UMAMI_WEBSITE_ID', '');
        vi.stubEnv('VITE_FARO_URL', '');

        expect(isAnalyticsConsentEnabled()).toBe(false);
    });

    it('is on when only Faro is configured: its measurement needs consent too', () => {
        vi.stubEnv('VITE_UMAMI_WEBSITE_ID', '');
        vi.stubEnv('VITE_FARO_URL', 'https://faro.example.com/collect');

        expect(isAnalyticsConsentEnabled()).toBe(true);
    });

    it('is on whenever Umami is configured, with no other flag', () => {
        vi.stubEnv('VITE_UMAMI_WEBSITE_ID', 'site-1');
        vi.stubEnv('VITE_UMAMI_SRC', 'https://umami.example.com/script.js');
        vi.stubEnv('VITE_FARO_URL', '');

        expect(isAnalyticsConsentEnabled()).toBe(true);
    });
});
