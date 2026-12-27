/**
 * @module
 * Guest analytics consent: unknown / granted / denied, persisted in a first-party cookie
 * the same way `session.ts` persists `rememberMe` — through `@guebbit/js-toolkit`'s
 * `getCookie`/`setCookie`, already a dependency here, rather than a new one or `localStorage`.
 * Gated by Umami or Faro being configured (`isAnalyticsConsentEnabled`): the banner, the footer link
 * and `http/interceptors.ts`'s `Analytics-Consent` header all follow it. The answer also drives
 * Umami (it loads after `granted`, or for a visitor never asked where consent is not required; a no
 * always silences it), Faro (it loads only after
 * `granted`, a withdrawal pauses it), and the browsing events the page sends to Umami
 * (`trackBrowsing`).
 *
 * While signed in with an account, the account's own answer is the effective one (`accountChoice`):
 * the buttons write the account (a tier with accounts listens to `grant`/`deny`). An account that
 * holds no answer is asked, unless the browser says no; one that says no while the browser says
 * yes is told. A credential with no account, such as the dev/e2e admin key, has no answer: no
 * tracker starts (one a guest's yes already started runs until a reload), and the banner's answer
 * is not kept. See `docs/operate/umami.md#consent`.
 */
import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { getCookie, setCookie } from '@guebbit/js-toolkit';
import { BROWSER_STORAGE_NAME, SIX_MONTHS_DAYS } from '@/infrastructure/browser-storage.ts';
import { readFaroConfig, readUmamiConfig } from '@/infrastructure/observability/config.ts';
import {
    useObservabilityStore,
    type UmamiEventData
} from '@/infrastructure/observability/store.ts';
import { useSessionStore } from '@/infrastructure/session.ts';

/**
 * Name of the first-party cookie holding the visitor's own choice.
 */
const COOKIE_NAME = BROWSER_STORAGE_NAME.analyticsConsent;

/**
 * How long the choice survives a closed browser — about six months, after which the visitor is
 * asked again (the CNIL and Garante guidance): long enough that answering the banner once is the
 * common case, short enough that a stale opt-in does not outlive anyone's memory of giving it.
 */
const COOKIE_DAYS = SIX_MONTHS_DAYS;

/**
 * A guest's answer to the consent banner, or the absence of one.
 */
export type AnalyticsConsentChoice = 'unknown' | 'granted' | 'denied';

/**
 * Whether the app asks for analytics consent at all: when Umami or Faro is configured. With
 * neither there is nothing to gate, so no banner, no footer link, no header.
 *
 * @returns `true` when a Umami website id or a Faro receiver URL (or a runtime twin) is set.
 */
export const isAnalyticsConsentEnabled = (): boolean =>
    readUmamiConfig() !== undefined || readFaroConfig() !== undefined;

/**
 * Reads the cookie a previous visit may have left, defaulting to `unknown` for anything else — a
 * cookie from a build with a different vocabulary included.
 *
 * @returns The stored choice, or `unknown`.
 */
const readStoredChoice = (): AnalyticsConsentChoice => {
    const value = getCookie(COOKIE_NAME);
    return value === 'granted' || value === 'denied' ? value : 'unknown';
};

/**
 * Writes the choice to the cookie, `; Secure` over HTTPS same as `session.ts`'s own cookies —
 * neither is a credential, but there is no reason to send either over plain HTTP by default.
 *
 * @param choice - The value to persist.
 */
const writeStoredChoice = (choice: Exclude<AnalyticsConsentChoice, 'unknown'>) => {
    /**
     * js-toolkit `setCookie(name, value, options)`: `days` = lifetime, `path: '/'` = site-wide,
     * `sameSite: 'Lax'` = sent on top-level navigations only. `secure` follows the page's protocol.
     */
    setCookie(COOKIE_NAME, choice, {
        days: COOKIE_DAYS,
        path: '/',
        secure: location.protocol === 'https:',
        sameSite: 'Lax'
    });
};

/**
 * The consent banner's own state: what was chosen, and the actions its buttons press.
 */
export const useAnalyticsConsentStore = defineStore('analytics-consent', () => {
    /**
     * The current choice — `unknown` until the banner is answered, then whichever button was
     * pressed, restored from the cookie on every fresh load.
     */
    const choice = ref<AnalyticsConsentChoice>(readStoredChoice());

    /**
     * What is known of the signed-in account's answer. Pushed in by the module that holds accounts.
     *
     * - `true` / `false` — the account's own answer, which outranks the guest cookie.
     * - `'unanswered'` — the account was read and holds none.
     * - `undefined` — signed out, or not read yet.
     */
    const accountChoice = ref<boolean | 'unanswered' | undefined>();

    /**
     * The answer that applies right now: the account's when it holds one, else the cookie's. An
     * account read with no answer takes a cookie's no but not its yes, which may be someone else's.
     */
    const effective = computed<AnalyticsConsentChoice>(() => {
        if (accountChoice.value === undefined) return choice.value;
        if (accountChoice.value === 'unanswered')
            return choice.value === 'denied' ? 'denied' : 'unknown';
        return accountChoice.value ? 'granted' : 'denied';
    });

    /**
     * {@link effective} as the three answers the trackers and the backend take: `true`, `false`, or
     * `undefined` for never asked.
     */
    const effectiveAnswer = computed<boolean | undefined>(() =>
        effective.value === 'unknown' ? undefined : effective.value === 'granted'
    );

    /**
     * Whether a signed-in account's answer is on its way, being read or saved: neither the question
     * nor the line says anything meanwhile. A module with accounts says so; one without never does.
     */
    const accountAnswerDue = ref(false);

    /**
     * Says that the account's answer is on its way, until {@link setAccountChoice}.
     */
    const expectAccountAnswer = () => {
        accountAnswerDue.value = true;
    };

    /**
     * Records the account's answer (`undefined` clears it, e.g. on sign-out).
     *
     * @param value - The account's `analyticsConsent`, `'unanswered'` for one read without any, or
     *  `undefined` when no account is read.
     */
    const setAccountChoice = (value: boolean | 'unanswered' | undefined) => {
        accountAnswerDue.value = false;
        accountChoice.value = value;
    };

    /**
     * Whether the banner was reopened from the "privacy choices" link, so an answered visitor can
     * change their mind (GDPR Art. 7(3): withdrawing is as easy as consenting).
     */
    const reopened = ref(false);

    /**
     * Whether the banner should ask: not yet answered and no account answer on its way, or
     * deliberately reopened.
     */
    const promptOpen = computed(
        () => reopened.value || (effective.value === 'unknown' && !accountAnswerDue.value)
    );

    /**
     * Whether an account has been read, so the answer asked for is that account's.
     */
    const accountRead = computed(() => accountChoice.value !== undefined);

    /**
     * Whether the account says no while this browser still says yes, for when nobody is signed in.
     */
    const browserDisagrees = computed(
        () => accountChoice.value === false && choice.value === 'granted'
    );

    /**
     * Whether "Leave it" was pressed. In memory only: the next page load says it again.
     */
    const leftAsIs = ref(false);

    /**
     * {@link browserDisagrees}, until "Leave it" and while no new answer is on its way: when the
     * banner says so.
     */
    const disagreementOpen = computed(
        () => browserDisagrees.value && !leftAsIs.value && !accountAnswerDue.value
    );

    /**
     * Whether a signed-in visitor's own answer is still on its way: a session is held (or its hint
     * cookie says one can be restored) and the account module has not pushed {@link accountChoice}
     * yet.
     * The guest cookie says nothing about this account, so it must not start a tracker meanwhile.
     */
    const awaitingAccountAnswer = (): boolean =>
        accountChoice.value === undefined &&
        (useSessionStore().hasSession || Boolean(getCookie(BROWSER_STORAGE_NAME.isAuth)));

    /**
     * Pushes the current answer to the trackers: Umami loads on `granted` and is silenced on a
     * no, and (where consent is not required) loads for a visitor never asked; Faro loads on
     * `granted` only. Called at boot, on every answer and after a logout (the account's own
     * answer stops applying then). While a signed-in account's answer has not arrived, Umami is
     * held, also where consent is not required, and Faro does not start: a stale `granted` guest
     * cookie must not boot a tracker for an account that declined.
     */
    const syncTracker = () => {
        const observability = useObservabilityStore();
        const pending = awaitingAccountAnswer();
        observability.setUmamiConsent(pending ? false : effectiveAnswer.value);
        observability.setFaroConsent(!pending && effectiveAnswer.value === true);
    };

    /**
     * Sends one browsing event (a search made) to Umami, so what only the browser knows is counted.
     *
     * Nothing is sent before the visitor has agreed, and nothing is queued before that. Between the
     * yes and the tracker script's load the event waits in the observability store's small queue.
     *
     * @param name - The event's name, listed in `docs/operate/umami.md`.
     * @param data - The event's properties, if any.
     */
    const trackBrowsing = (name: string, data?: UmamiEventData): void => {
        if (!isAnalyticsConsentEnabled() || effective.value !== 'granted') return;

        useObservabilityStore().trackUmamiEvent(name, data);
    };

    /**
     * Writes the guest cookie, unless the answer belongs to the account: while a session is
     * active (or the account already holds an answer) the account module saves it instead.
     *
     * @param value - The button's answer.
     */
    const recordGuestChoice = (value: Exclude<AnalyticsConsentChoice, 'unknown'>) => {
        if (accountChoice.value !== undefined || useSessionStore().isAuth) return;
        choice.value = value;
        writeStoredChoice(value);
    };

    /**
     * Records that the visitor accepted analytics tracking.
     */
    const grant = () => {
        reopened.value = false;
        recordGuestChoice('granted');
        syncTracker();
    };

    /**
     * Records that the visitor declined analytics tracking (also the withdrawal path).
     */
    const deny = () => {
        reopened.value = false;
        recordGuestChoice('denied');
        syncTracker();
    };

    /**
     * "Say no here too": the browser's own answer becomes no. Not {@link deny}: the account module
     * saves what that one says to the account, and it writes no cookie while signed in. The
     * trackers are already off, since the account says no.
     */
    const denyBrowserToo = () => {
        choice.value = 'denied';
        writeStoredChoice('denied');
    };

    /**
     * "Leave it": the browser keeps its yes.
     */
    const keepBrowserYes = () => {
        leftAsIs.value = true;
    };

    /**
     * Shows the banner again, whatever was answered before.
     */
    const reopen = () => {
        reopened.value = true;
    };

    return {
        choice,
        effective,
        effectiveAnswer,
        promptOpen,
        accountRead,
        browserDisagrees,
        disagreementOpen,
        grant,
        deny,
        denyBrowserToo,
        keepBrowserYes,
        reopen,
        syncTracker,
        trackBrowsing,
        expectAccountAnswer,
        setAccountChoice
    };
});
