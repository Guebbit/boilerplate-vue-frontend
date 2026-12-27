/**
 * `HumanCheck.vue` — the provider-neutral human-challenge widget. Its whole job is picking the
 * right BRANCH off `GET /config`'s answer; the real vendor widgets (`altcha`'s web
 * component, Cloudflare's `window.turnstile`) are mocked out entirely, since exercising them for
 * real would test a library, not this component.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import HumanCheck from '../components/HumanCheck.vue';
import { fetchAntibotConfig } from '../config.ts';
import { i18n, loadLocale } from '@/i18n';
import { logger } from '@/infrastructure/utils/logger.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

wireModulesIntoCore();

// The deployed API's address, with the trailing slash an operator may leave on it.
vi.mock('@/infrastructure/runtime-config.ts', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@/infrastructure/runtime-config.ts')>()),
    readApiUrl: () => 'https://api.example.test/'
}));

/**
 * Side-effect only: HumanCheck imports 'altcha' to register <altcha-widget>. Mocked to an empty
 * module so no real custom-element/proof-of-work code runs — the branch under test is which tag
 * gets rendered, not what the tag does once upgraded.
 */
vi.mock('altcha', () => ({}));

vi.mock('../config.ts', async (importOriginal) => {
    const actual = await importOriginal<typeof import('../config.ts')>();
    return { ...actual, fetchAntibotConfig: vi.fn() };
});

/** The two methods of the real `<altcha-widget>` the component calls. */
class FakeAltchaWidget extends HTMLElement {
    configure = vi.fn();

    reset = vi.fn();
}

customElements.define('altcha-widget', FakeAltchaWidget);

beforeEach(() => loadLocale('en'));

/**
 * A `GET /config` body for the given provider.
 *
 * @param provider - The provider name to answer with.
 * @param parameters - Its public parameters, empty for `none`.
 */
const config = (provider: string, parameters: Record<string, string> = {}) => ({
    provider,
    parameters,
    rungs: { identityBudgets: true as const, emailPolicy: 'off' as const }
});

/** Mounts the box with the real i18n and lets the provider read settle. */
const mountCheck = () => {
    const wrapper = mount(HumanCheck, { global: { plugins: [i18n] } });
    return flushPromises().then(() => wrapper);
};

/** The mounted box. */
type Check = Awaited<ReturnType<typeof mountCheck>>;

/** The fake widget inside it. */
const widgetOf = (wrapper: Check): FakeAltchaWidget => {
    const { element } = wrapper.get('altcha-widget');
    if (!(element instanceof FakeAltchaWidget)) throw new TypeError('The widget was not upgraded');
    return element;
};

/** The line a screen reader is told; present before anything is written into it. */
const spoken = (wrapper: Check) => wrapper.get('[role=status]').text();

afterEach(() => {
    delete (globalThis as { turnstile?: unknown }).turnstile;
    for (const script of document.querySelectorAll('script[data-antibot-vendor]')) script.remove();
    vi.clearAllMocks();
});

describe('HumanCheck — provider branching', () => {
    it('renders nothing while the provider is none', async () => {
        vi.mocked(fetchAntibotConfig).mockResolvedValue(config('none'));

        const wrapper = await mountCheck();

        expect(wrapper.find('[data-test=human-check-altcha]').exists()).toBe(false);
        expect(wrapper.find('[data-test=human-check-turnstile]').exists()).toBe(false);
    });

    it('renders the altcha widget when altcha is active', async () => {
        vi.mocked(fetchAntibotConfig).mockResolvedValue(config('altcha'));

        const wrapper = await mountCheck();

        expect(wrapper.find('[data-test=human-check-altcha]').exists()).toBe(true);
        expect(wrapper.find('altcha-widget').exists()).toBe(true);
        expect(wrapper.find('[data-test=human-check-turnstile]').exists()).toBe(false);
    });

    it('loads the turnstile vendor script when turnstile is active', async () => {
        vi.mocked(fetchAntibotConfig).mockResolvedValue(
            config('turnstile', {
                siteKey: 'site-key-123',
                scriptUrl: 'https://challenges.cloudflare.com/turnstile/v0/api.js'
            })
        );

        const wrapper = await mountCheck();

        expect(wrapper.find('[data-test=human-check-turnstile]').exists()).toBe(true);
        expect(wrapper.find('[data-test=human-check-altcha]').exists()).toBe(false);
        expect(
            document.querySelector(
                'script[data-antibot-vendor="https://challenges.cloudflare.com/turnstile/v0/api.js"]'
            )
        ).not.toBeNull();
    });

    it('emits solved with the token once the visitor solves the challenge', async () => {
        vi.mocked(fetchAntibotConfig).mockResolvedValue(config('altcha'));

        const wrapper = await mountCheck();
        expect(wrapper.emitted('solved')).toBeUndefined();

        // ALTCHA's `verified` event carries the solved payload.
        wrapper
            .find('altcha-widget')
            .element.dispatchEvent(
                new CustomEvent('verified', { detail: { payload: 'solved-token' } })
            );

        expect(wrapper.emitted('solved')).toEqual([['solved-token']]);
    });
});

describe('HumanCheck — where the ALTCHA challenge comes from', () => {
    it('hands the widget the address, so the challenge is fetched when the box is ticked', async () => {
        vi.mocked(fetchAntibotConfig).mockResolvedValue(
            config('altcha', { challengeUrl: '/antibot/challenge' })
        );

        const wrapper = await mountCheck();

        const widget = widgetOf(wrapper);
        expect(widget.configure).toHaveBeenCalledExactlyOnceWith({
            challenge: 'https://api.example.test/antibot/challenge'
        });
    });
});

describe('HumanCheck — after a try has spent the check', () => {
    it('empties the same ALTCHA box and says to tick it again, until it is solved', async () => {
        vi.mocked(fetchAntibotConfig).mockResolvedValue(
            config('altcha', { challengeUrl: '/antibot/challenge' })
        );
        const wrapper = await mountCheck();
        const widget = widgetOf(wrapper);
        expect(spoken(wrapper)).toBe('');

        await wrapper.setProps({ resetSignal: 1 });

        expect(widget.reset).toHaveBeenCalledTimes(1);
        // The same element: a redrawn box would drop the focus to the top of the page.
        expect(wrapper.get('altcha-widget').element).toBe(widget);
        expect(spoken(wrapper)).toBe('Tick the check again');

        widget.dispatchEvent(new CustomEvent('verified', { detail: { payload: 'again' } }));
        await nextTick();

        expect(spoken(wrapper)).toBe('');
    });

    it('says to tick again when a solved ALTCHA check grows old', async () => {
        vi.mocked(fetchAntibotConfig).mockResolvedValue(config('altcha'));
        const wrapper = await mountCheck();

        wrapper.get('altcha-widget').element.dispatchEvent(new CustomEvent('expired'));
        await nextTick();

        expect(spoken(wrapper)).toBe('Tick the check again');
    });

    it('resets the Turnstile box by its id', async () => {
        const turnstile = { render: vi.fn(() => 'widget-7'), remove: vi.fn(), reset: vi.fn() };
        vi.mocked(fetchAntibotConfig).mockResolvedValue(
            config('turnstile', { siteKey: 'key', scriptUrl: 'https://vendor.test/api.js' })
        );
        const wrapper = await mountCheck();
        Object.assign(globalThis, { turnstile });
        document.querySelector('script[data-antibot-vendor]')?.dispatchEvent(new Event('load'));
        await flushPromises();

        await wrapper.setProps({ resetSignal: 1 });

        expect(turnstile.reset).toHaveBeenCalledExactlyOnceWith('widget-7');
        expect(spoken(wrapper)).toBe('Tick the check again');
    });
});

describe('HumanCheck — an API that cannot be reached', () => {
    it('renders no widget, logs it, and leaves no unhandled rejection behind', async () => {
        const warned = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);
        // What the http layer rejects with when nothing answered at all.
        vi.mocked(fetchAntibotConfig).mockRejectedValue(
            aProblem(0, [{ code: 'NETWORK_ERROR', message: 'Could not reach the server.' }])
        );

        const wrapper = await mountCheck();

        expect(wrapper.find('[data-test=human-check-altcha]').exists()).toBe(false);
        expect(wrapper.find('[data-test=human-check-turnstile]').exists()).toBe(false);
        expect(warned).toHaveBeenCalledTimes(1);
        warned.mockRestore();
    });
});
