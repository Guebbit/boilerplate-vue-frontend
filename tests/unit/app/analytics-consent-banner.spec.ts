/**
 * `AppAnalyticsConsentBanner` — its three states: hidden while neither Umami nor Faro is configured, shown
 * while the guest's choice is `unknown`, and gone again the moment either button is pressed. And the
 * room it asks the page to keep free while it shows.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { nextTick, reactive } from 'vue';
import AppAnalyticsConsentBanner from '@/app/components/AppAnalyticsConsentBanner.vue';
import vuetify from '@/ui/vuetify';
import { asStub } from '../../support/stub.ts';

/** Stub for the consent store's `grant`. */
const grant = vi.fn();

/** Stub for the consent store's `deny`. */
const deny = vi.fn();

/** Whether the prompt is open, as the mocked store reports it. */
const promptOpen = reactive({ value: true });

/** The guest's stored choice, as the mocked store reports it. */
const consentChoice = { value: 'unknown' as 'unknown' | 'granted' | 'denied' };

/** Whether the mocked build flag turns the feature on. */
let flagEnabled = true;

vi.mock('@/infrastructure/analytics-consent.ts', () => ({
    useAnalyticsConsentStore: () => ({
        get choice() {
            return consentChoice.value;
        },
        get promptOpen() {
            return promptOpen.value;
        },
        grant,
        deny
    }),
    isAnalyticsConsentEnabled: () => flagEnabled
}));

/** Whether the mocked build has a Faro receiver configured. */
let faroConfigured = false;

vi.mock('@/infrastructure/observability/config.ts', () => ({
    readFaroConfig: () => (faroConfigured ? { url: 'http://collector/collect' } : undefined),
    // No Umami in this browser: the usage sentence must not depend on it.
    readUmamiConfig: () => undefined
}));

vi.mock('vue-i18n', async (importOriginal) => {
    const actual = await importOriginal<typeof import('vue-i18n')>();
    return { ...actual, useI18n: () => ({ t: (key: string) => key }) };
});

/** Mounts the banner with a real Pinia and Vuetify. */
const mountBanner = () =>
    mount(AppAnalyticsConsentBanner, { global: { plugins: [createPinia(), vuetify] } });

beforeEach(() => {
    flagEnabled = true;
    faroConfigured = false;
    consentChoice.value = 'unknown';
    promptOpen.value = true;
    grant.mockReset();
    deny.mockReset();
});

describe('AppAnalyticsConsentBanner', () => {
    it('renders nothing when neither Umami nor Faro is configured, whatever the choice', () => {
        flagEnabled = false;

        expect(mountBanner().find('[data-test="analytics-consent-banner"]').exists()).toBe(false);
    });

    it('names the usage statistics whatever the browser measures: the yes also reaches the server', () => {
        const withoutFaro = mountBanner().text();
        expect(withoutFaro).toContain('analytics-consent.usage');
        expect(withoutFaro).not.toContain('analytics-consent.crash-reports');

        faroConfigured = true;
        const withFaro = mountBanner().text();
        expect(withFaro).toContain('analytics-consent.usage');
        expect(withFaro).toContain('analytics-consent.crash-reports');
    });

    it('shows the banner while the choice is unknown', () => {
        expect(mountBanner().find('[data-test="analytics-consent-banner"]').exists()).toBe(true);
    });

    it('shows the banner again for an answered visitor once reopened', () => {
        consentChoice.value = 'granted';
        promptOpen.value = true;

        expect(mountBanner().find('[data-test="analytics-consent-banner"]').exists()).toBe(true);
    });

    it('hides the banner once granted', () => {
        consentChoice.value = 'granted';
        promptOpen.value = false;

        expect(mountBanner().find('[data-test="analytics-consent-banner"]').exists()).toBe(false);
    });

    it('hides the banner once denied', () => {
        consentChoice.value = 'denied';
        promptOpen.value = false;

        expect(mountBanner().find('[data-test="analytics-consent-banner"]').exists()).toBe(false);
    });

    it('Accept calls grant()', () =>
        mountBanner()
            .get('[data-test="analytics-consent-accept"]')
            .trigger('click')
            .then(() => {
                expect(grant).toHaveBeenCalledOnce();
                expect(deny).not.toHaveBeenCalled();
            }));

    it('Decline calls deny()', () =>
        mountBanner()
            .get('[data-test="analytics-consent-decline"]')
            .trigger('click')
            .then(() => {
                expect(deny).toHaveBeenCalledOnce();
                expect(grant).not.toHaveBeenCalled();
            }));

    it('gives Decline the same weight as Accept: one variant, no colour on either', () => {
        const wrapper = mountBanner();
        const decline = wrapper.get('[data-test="analytics-consent-decline"]');
        const accept = wrapper.get('[data-test="analytics-consent-accept"]');

        const looks = (button: typeof decline) =>
            button
                .classes()
                .filter((name) => name.startsWith('v-btn--variant') || name.startsWith('bg-'))
                .toSorted();
        expect(looks(decline)).toEqual(looks(accept));
        expect(looks(accept)).toContain('v-btn--variant-tonal');
        expect(accept.classes()).not.toContain('bg-primary');
    });

    it('keeps both choices out of the text that scrolls, so neither can be scrolled away', () => {
        const text = mountBanner().get('[data-test="analytics-consent-text"]');

        expect(text.text()).toContain('analytics-consent.message');
        expect(text.attributes('tabindex')).toBe('0');
        expect(text.find('button').exists()).toBe(false);
    });
});

/** The room the page is told to keep, empty while none is. */
const room = () => document.documentElement.style.getPropertyValue('--consent-reserve');

describe('AppAnalyticsConsentBanner: the room it keeps free', () => {
    /** The callback the banner's observer was made with, and the boxes it watches. */
    const observer = {
        report: vi.fn<(height: number) => void>(),
        watched: [] as Element[]
    };

    beforeEach(() => {
        observer.report = vi.fn();
        observer.watched = [];
        // jsdom has no layout: the size is reported by hand.
        vi.stubGlobal(
            'ResizeObserver',
            class {
                constructor(callback: ResizeObserverCallback) {
                    observer.report = vi.fn((height: number) => {
                        callback(
                            [asStub<ResizeObserverEntry>({ contentRect: { height } })],
                            asStub<ResizeObserver>(this)
                        );
                    });
                }

                observe(element: Element) {
                    observer.watched.push(element);
                }

                unobserve() {}

                disconnect() {
                    observer.watched = [];
                }
            }
        );
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('is its own height, and follows it', async () => {
        const wrapper = mountBanner();
        await nextTick();
        expect(observer.watched).toEqual([wrapper.get('.consent-banner').element]);

        observer.report(414);
        expect(room()).toBe('414px');

        observer.report(343.5);
        expect(room()).toBe('343.5px');
        wrapper.unmount();
    });

    it('is given back once the visitor answers, and asked again when the banner reopens', async () => {
        const wrapper = mountBanner();
        await nextTick();
        observer.report(414);
        expect(room()).toBe('414px');

        promptOpen.value = false;
        await nextTick();
        expect(room()).toBe('');
        expect(observer.watched).toEqual([]);

        promptOpen.value = true;
        await nextTick();
        expect(observer.watched).toEqual([wrapper.get('.consent-banner').element]);
        wrapper.unmount();
    });

    it('is given back when the shell goes', async () => {
        const wrapper = mountBanner();
        await nextTick();
        observer.report(414);
        expect(room()).toBe('414px');

        wrapper.unmount();
        expect(room()).toBe('');
    });
});
