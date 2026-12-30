/**
 * `AppAnalyticsConsentBanner`: hidden while neither Umami nor Faro is configured, the question
 * while the choice is `unknown`, the line about a browser that disagrees with its account, and gone
 * again once answered. And the room it asks the page to keep free while it shows.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { nextTick, reactive } from 'vue';
import AppAnalyticsConsentBanner from '@/app/components/AppAnalyticsConsentBanner.vue';
import vuetify from '@/ui/vuetify';
import { asStub } from '../../support/stub.ts';

/** Stub for the consent store's `grant`. */
const grant = vi.fn();

/** Stub for the consent store's `deny`. */
const deny = vi.fn();

/** Stub for the consent store's `denyBrowserToo`. */
const denyBrowserToo = vi.fn();

/** Stub for the consent store's `keepBrowserYes`. */
const keepBrowserYes = vi.fn();

/** Whether the prompt is open, as the mocked store reports it. */
const promptOpen = reactive({ value: true });

/** Whether an account has been read, as the mocked store reports it. */
const accountRead = reactive({ value: false });

/** Whether the line about the browser's yes is open, as the mocked store reports it. */
const disagreementOpen = reactive({ value: false });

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
        get accountRead() {
            return accountRead.value;
        },
        get disagreementOpen() {
            return disagreementOpen.value;
        },
        grant,
        deny,
        denyBrowserToo,
        keepBrowserYes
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
    accountRead.value = false;
    disagreementOpen.value = false;
    grant.mockReset();
    deny.mockReset();
    denyBrowserToo.mockReset();
    keepBrowserYes.mockReset();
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

describe('AppAnalyticsConsentBanner: for a signed-in account', () => {
    it('says the answer is for the account only once one has been read', () => {
        expect(mountBanner().text()).not.toContain('analytics-consent.account-scope');

        accountRead.value = true;
        expect(mountBanner().text()).toContain('analytics-consent.account-scope');
    });

    it('shows the line and its two buttons in place of the question', () => {
        promptOpen.value = false;
        accountRead.value = true;
        disagreementOpen.value = true;

        const wrapper = mountBanner();

        const box = wrapper.get('[data-test="analytics-consent-text"]');
        expect(box.text()).toBe('analytics-consent.account-says-no');
        // The box takes the focus: its description is the sentence a screen reader then reads.
        expect(wrapper.find(`#${String(box.attributes('aria-describedby'))}`).text()).toBe(
            'analytics-consent.account-says-no'
        );
        expect(wrapper.find('[data-test="analytics-consent-accept"]').exists()).toBe(false);
        expect(wrapper.find('[data-test="analytics-consent-decline"]').exists()).toBe(false);
    });

    it('puts a reopened question first, never both texts', () => {
        promptOpen.value = true;
        accountRead.value = true;
        disagreementOpen.value = true;

        const wrapper = mountBanner();

        expect(wrapper.text()).toContain('analytics-consent.message');
        expect(wrapper.text()).not.toContain('analytics-consent.account-says-no');
        expect(wrapper.find('[data-test="analytics-consent-deny-browser"]').exists()).toBe(false);
    });

    it.each([
        { button: 'deny-browser', called: denyBrowserToo, other: keepBrowserYes },
        { button: 'leave-browser', called: keepBrowserYes, other: denyBrowserToo }
    ])('$button presses its own action, and no answer', async ({ button, called, other }) => {
        promptOpen.value = false;
        disagreementOpen.value = true;

        await mountBanner().get(`[data-test="analytics-consent-${button}"]`).trigger('click');

        expect(called).toHaveBeenCalledOnce();
        expect(other).not.toHaveBeenCalled();
        expect(deny).not.toHaveBeenCalled();
        expect(grant).not.toHaveBeenCalled();
    });

    it('gives the two buttons of the line one look', () => {
        promptOpen.value = false;
        disagreementOpen.value = true;
        const wrapper = mountBanner();

        const looks = (name: string) =>
            wrapper.get(`[data-test="analytics-consent-${name}"]`).classes().toSorted();
        expect(looks('deny-browser')).toEqual(looks('leave-browser'));
        expect(looks('leave-browser')).toContain('v-btn--variant-tonal');
    });
});

/** The classes of the grid holding the button named. */
const gridOf = (name: string) =>
    mountBanner().get(`[data-test="analytics-consent-${name}"]`).element.parentElement?.classList;

describe('AppAnalyticsConsentBanner: the line in the question’s place', () => {
    it('stacks the line’s buttons on a phone, and keeps the question’s side by side', () => {
        const question = gridOf('accept');
        expect(question).toContain('grid-cols-2');
        expect(question).not.toContain('sm:grid-cols-2');

        promptOpen.value = false;
        disagreementOpen.value = true;
        const line = gridOf('deny-browser');
        expect(line).toContain('sm:grid-cols-2');
        expect(line).not.toContain('grid-cols-2');
    });

    it('takes the focus to the line when a press turns the question into it', async () => {
        accountRead.value = true;
        deny.mockImplementation(() => {
            promptOpen.value = false;
            disagreementOpen.value = true;
        });
        const wrapper = mount(AppAnalyticsConsentBanner, {
            global: { plugins: [createPinia(), vuetify] },
            attachTo: document.body
        });
        const decline = wrapper.get<HTMLButtonElement>('[data-test="analytics-consent-decline"]');
        decline.element.focus();

        await decline.trigger('click');
        await flushPromises();

        expect(document.activeElement).toBe(
            wrapper.get('[data-test="analytics-consent-text"]').element
        );
        wrapper.unmount();
    });

    it.each([
        { where: 'nowhere', lands: 'on the line' },
        { where: 'elsewhere', lands: 'where the person put it' }
    ])(
        'a line that comes after the save, the focus gone $where: it ends $lands',
        async ({ where }) => {
            accountRead.value = true;
            // The question closes at the press; the account's no arrives once the save has ended.
            deny.mockImplementation(() => {
                promptOpen.value = false;
            });
            const wrapper = mount(AppAnalyticsConsentBanner, {
                global: { plugins: [createPinia(), vuetify] },
                attachTo: document.body
            });
            const outside = document.createElement('button');
            document.body.append(outside);
            const decline = wrapper.get<HTMLButtonElement>(
                '[data-test="analytics-consent-decline"]'
            );
            decline.element.focus();
            await decline.trigger('click');
            await flushPromises();
            expect(document.activeElement).toBe(document.body);
            if (where === 'elsewhere') outside.focus();

            disagreementOpen.value = true;
            await flushPromises();

            expect(document.activeElement).toBe(
                where === 'elsewhere'
                    ? outside
                    : wrapper.get('[data-test="analytics-consent-text"]').element
            );
            outside.remove();
            wrapper.unmount();
        }
    );

    it.each([
        { button: 'accept', press: grant },
        { button: 'decline', press: deny }
    ])(
        '$button, then the focus used elsewhere and left: a later line takes none',
        async ({ button, press }) => {
            accountRead.value = true;
            press.mockImplementation(() => {
                promptOpen.value = false;
            });
            const wrapper = mount(AppAnalyticsConsentBanner, {
                global: { plugins: [createPinia(), vuetify] },
                attachTo: document.body
            });
            const pressed = wrapper.get<HTMLButtonElement>(
                `[data-test="analytics-consent-${button}"]`
            );
            pressed.element.focus();
            await pressed.trigger('click');
            await flushPromises();

            // Another field, used and then left: the focus is on `<body>` again.
            const field = document.createElement('input');
            document.body.append(field);
            field.focus();
            field.blur();
            expect(document.activeElement).toBe(document.body);

            disagreementOpen.value = true;
            await flushPromises();

            expect(wrapper.find('[data-test="analytics-consent-text"]').exists()).toBe(true);
            expect(document.activeElement).toBe(document.body);
            field.remove();
            wrapper.unmount();
        }
    );

    it('takes no focus when the banner appears by itself', async () => {
        promptOpen.value = false;
        const wrapper = mount(AppAnalyticsConsentBanner, {
            global: { plugins: [createPinia(), vuetify] },
            attachTo: document.body
        });

        disagreementOpen.value = true;
        await flushPromises();

        expect(wrapper.find('[data-test="analytics-consent-text"]').exists()).toBe(true);
        expect(document.activeElement).toBe(document.body);
        wrapper.unmount();
    });

    it('leaves the focus alone when the person is elsewhere on the page', async () => {
        accountRead.value = true;
        const wrapper = mount(AppAnalyticsConsentBanner, {
            global: { plugins: [createPinia(), vuetify] },
            attachTo: document.body
        });
        const outside = document.createElement('button');
        document.body.append(outside);
        outside.focus();

        promptOpen.value = false;
        disagreementOpen.value = true;
        await flushPromises();

        expect(wrapper.get('[data-test="analytics-consent-text"]').text()).toBe(
            'analytics-consent.account-says-no'
        );
        expect(document.activeElement).toBe(outside);
        outside.remove();
        wrapper.unmount();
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
