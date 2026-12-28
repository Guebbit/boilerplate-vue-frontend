/**
 * @module
 * A profile save answered 412 (the record changed since this page loaded it): the form warns in
 * place, offers "reload latest", and re-reads `GET /account` when it is pressed. Its own file rather than a block in `profile-page.spec.ts`, whose `orvalMutator` mock
 * answers every PATCH with a success and is shared by all of that file's cases.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import Profile from '../views/Profile.vue';
import { orvalMutator } from '@/infrastructure/http';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { useAccountProfileStore } from '../stores/profile.ts';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { parseOrvalFixture } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { accountView } from '../../../../tests/support/unit/account-view.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';
import { useAnalyticsConsentStore } from '@/infrastructure/analytics-consent.ts';
import { saveConsentAnswers } from '../consent-preference.ts';
import { persistLocalePreference } from '../locale-preference.ts';
import type * as LocaleOverrides from '@/infrastructure/locale-overrides.ts';

wireModulesIntoCore();

vi.mock('@/infrastructure/http', () => ({ orvalMutator: vi.fn() }));

/** The languages the caller is previewing as drafts; `isDraftLanguage` reads it. */
const drafts = vi.hoisted(() => new Set<string>());

vi.mock('@/infrastructure/locale-overrides.ts', (importOriginal) =>
    importOriginal<typeof LocaleOverrides>().then((actual) => ({
        ...actual,
        isDraftLanguage: (tag: string) => drafts.has(tag)
    }))
);

/**
 * The real app router — child panels resolve links through it.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * The record `GET /account` answers with.
 */
const USER = {
    id: 'u1',
    username: 'ada',
    email: 'ada@example.com',
    role: 'customer',
    analyticsConsent: false
};

/**
 * The reject envelope `onResponseReject` builds for the API's 412.
 */
const PRECONDITION_FAILED = aProblem(412, [
    { code: 'PRECONDITION_FAILED', message: 'Precondition failed' }
]);

/**
 * How many times the profile was read.
 */
const profileReads = () =>
    vi
        .mocked(orvalMutator)
        .mock.calls.filter(([config]) => config.method === 'GET' && config.url === '/account')
        .length;

/**
 * Answers every read as usual and every `PATCH /account` with the 412.
 */
const mockRefusedPatch = () => {
    vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) => {
        // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
        if (config.method === 'PATCH') return Promise.reject(PRECONDITION_FAILED);
        return Promise.resolve(parseOrvalFixture(config.method, config.url, accountView(USER, [])));
    });
};

/** The real page, every decorative sibling panel stubbed out. */
const mountPage = () =>
    mount(Profile, {
        global: {
            plugins: [router, vuetify, i18n],
            stubs: {
                ProfileAvatar: true,
                ProfilePasswordChange: true,
                ProfileTwoFactor: true,
                ProfileConnectedAccounts: true,
                ProfileSessions: true,
                ProfileExportData: true,
                ProfileDeleteAccount: true
            }
        }
    });

/**
 * Mounts the page, switches consent on and submits into the refusal.
 */
const submitRefused = () => {
    mockRefusedPatch();
    const wrapper = mountPage();
    return flushPromises()
        .then(() => wrapper.get('[data-test=profile-analytics-consent] input').setValue(true))
        .then(() => wrapper.get('form').trigger('submit'))
        .then(flushPromises)
        .then(() => wrapper);
};

beforeEach(() => {
    setActivePinia(createPinia());
    vi.mocked(orvalMutator).mockReset();
    drafts.clear();
    return loadLocale('en').then(() => router.push('/en/profile').then(() => router.isReady()));
});

describe('Profile — a save answered 412', () => {
    it('warns that the profile changed, and offers to reload', () =>
        submitRefused().then((wrapper) => {
            const alert = wrapper.get('[data-test=profile-form-error]');
            expect(alert.text()).toContain(i18n.global.t('generic.error-save-again'));
            expect(alert.classes().join(' ')).toContain('warning');
            expect(wrapper.find('[data-test=profile-reload-latest]').exists()).toBe(true);
        }));

    it('re-reads the profile past the store cache on "reload latest", and clears the warning', () =>
        submitRefused().then((wrapper) => {
            const readsBefore = profileReads();
            return wrapper
                .get('[data-test=profile-reload-latest]')
                .trigger('click')
                .then(flushPromises)
                .then(() => {
                    expect(profileReads()).toBe(readsBefore + 1);
                    expect(wrapper.find('[data-test=profile-reload-latest]').exists()).toBe(false);
                });
        }));
});

/** What `GET /account` answers in the cases below. */
let stored = USER;

/** Answers reads with {@link stored}; a `PATCH` waits for `write`. */
const mockHeldPatch = (write: Promise<unknown>) => {
    stored = USER;
    vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) => {
        const answer = (body: unknown) => parseOrvalFixture(config.method, config.url, body);
        // The write answers the bare record, the read the account view.
        return config.method === 'PATCH'
            ? write.then(() => answer(stored))
            : Promise.resolve(answer(accountView(stored, [])));
    });
};

/** What a field of the form holds. */
const field = (wrapper: ReturnType<typeof mountPage>, name: string) =>
    wrapper.get<HTMLInputElement>(`[data-test=profile-${name}] input`);

/**
 * Presses Save with the username `ada2`, held at the server until the caller lets it land with
 * the username `ada2` stored.
 */
const saveAda2 = () => {
    const write = Promise.withResolvers<undefined>();
    mockHeldPatch(write.promise);
    const wrapper = mountPage();
    return flushPromises()
        .then(() => field(wrapper, 'username').setValue('ada2'))
        .then(() => wrapper.get('form').trigger('submit'))
        .then(flushPromises)
        .then(() => ({
            wrapper,
            land: () => {
                stored = { ...USER, username: 'ada2' };
                write.resolve(undefined);
                return flushPromises();
            }
        }));
};

describe('Profile — words typed while a save travels', () => {
    it('keeps what was typed into another field', () =>
        saveAda2().then(({ wrapper, land }) =>
            field(wrapper, 'phone')
                .setValue('+15550100')
                .then(land)
                .then(() => {
                    expect(field(wrapper, 'username').element.value).toBe('ada2');
                    expect(field(wrapper, 'phone').element.value).toBe('+15550100');
                })
        ));

    it('keeps what was typed over the field that was sent', () =>
        saveAda2().then(({ wrapper, land }) =>
            field(wrapper, 'username')
                .setValue('ada3')
                .then(land)
                .then(() => {
                    expect(field(wrapper, 'username').element.value).toBe('ada3');
                    expect(
                        wrapper.get('button[type=submit]').attributes('disabled')
                    ).toBeUndefined();
                })
        ));
});

describe('Profile — a change from elsewhere under unsaved words', () => {
    it('warns, locks Save, and shows the stored record on "Reload latest"', () => {
        mockHeldPatch(Promise.resolve());
        const wrapper = mountPage();

        return flushPromises()
            .then(() => field(wrapper, 'username').setValue('ada2'))
            .then(() => {
                stored = { ...USER, username: 'grace' };
                return useAccountProfileStore().fetchProfile(true);
            })
            .then(flushPromises)
            .then(() => {
                expect(field(wrapper, 'username').element.value).toBe('ada2');
                expect(wrapper.get('button[type=submit]').attributes('disabled')).toBeDefined();
                return wrapper.get('[data-test=profile-reload-latest]').trigger('click');
            })
            .then(flushPromises)
            .then(() => {
                expect(field(wrapper, 'username').element.value).toBe('grace');
                expect(wrapper.find('[data-test=profile-reload-latest]').exists()).toBe(false);
            });
    });
});

/** A request body as JSON carries it: a key left `undefined` is not sent. */
const onWire = (body: unknown): object =>
    Object.fromEntries(Object.entries(body ?? {}).filter(([, value]) => value !== undefined));

/** The bodies of the writes as they reach the wire, oldest first: no `undefined` key. */
const writes = () =>
    vi
        .mocked(orvalMutator)
        .mock.calls.filter(([config]) => config.method === 'PATCH')
        .map(([config]) => onWire(config.data));

describe('Profile — the statistics banner answered over unsaved words', () => {
    const PHONE = '+15550100';

    /**
     * Signed in, a phone typed, then "Accept" on the banner, which saves the answer by itself.
     *
     * @param stores - Whether the server takes that save.
     */
    const acceptOverTypedPhone = (stores: boolean) => {
        stored = USER;
        vi.mocked(orvalMutator).mockImplementation(
            (config: { url?: string; method?: string; data?: unknown }) => {
                const answer = (body: unknown) =>
                    parseOrvalFixture(config.method, config.url, body);
                if (config.method !== 'PATCH')
                    return Promise.resolve(answer(accountView(stored, [])));
                // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
                if (!stores) return Promise.reject(aProblem(500, []));
                stored = { ...stored, ...onWire(config.data) };
                return Promise.resolve(answer(stored));
            }
        );
        signInForTest();
        // What boot does for the account module: the listener that saves the banner's answer.
        saveConsentAnswers();
        const wrapper = mountPage();
        return flushPromises()
            .then(() => field(wrapper, 'phone').setValue(PHONE))
            .then(() => {
                useAnalyticsConsentStore().grant();
                return flushPromises();
            })
            .then(() => wrapper);
    };

    it('keeps the words and Save open, and the next save does not undo the answer', () =>
        acceptOverTypedPhone(true).then((wrapper) => {
            expect(field(wrapper, 'phone').element.value).toBe(PHONE);
            expect(wrapper.find('[data-test=profile-reload-latest]').exists()).toBe(false);
            expect(wrapper.get('button[type=submit]').attributes('disabled')).toBeUndefined();
            return wrapper
                .get('form')
                .trigger('submit')
                .then(flushPromises)
                .then(() => {
                    expect(writes().at(-1)).toEqual({ phone: PHONE });
                });
        }));

    it('sends the new answer with the next save when the banner could not store it', () =>
        acceptOverTypedPhone(false).then((wrapper) =>
            wrapper
                .get('form')
                .trigger('submit')
                .then(flushPromises)
                .then(() => {
                    expect(writes().at(-1)).toEqual({ phone: PHONE, analyticsConsent: true });
                })
        ));
});

/**
 * Signed in on the page, with a server that stores what each write carries and answers it once
 * `write` resolves.
 */
const openSignedIn = (write: Promise<unknown> = Promise.resolve()) => {
    stored = USER;
    vi.mocked(orvalMutator).mockImplementation(
        (config: { url?: string; method?: string; data?: unknown }) => {
            const answer = (body: unknown) => parseOrvalFixture(config.method, config.url, body);
            if (config.method !== 'PATCH') return Promise.resolve(answer(accountView(stored, [])));
            stored = { ...stored, ...onWire(config.data) };
            return write.then(() => answer(stored));
        }
    );
    signInForTest();
    const wrapper = mountPage();
    return flushPromises().then(() => wrapper);
};

/** What the header's switch does: the page changes language, and the account remembers it. */
const switchToItalian = () =>
    loadLocale('it')
        .then(() => persistLocalePreference('it'))
        .then(flushPromises);

describe('Profile — the language switched in the header while the form is open', () => {
    const PHONE = '+15550100';

    it.each<[string, (wrapper: ReturnType<typeof mountPage>) => Promise<unknown>]>([
        [
            'after',
            (wrapper) => switchToItalian().then(() => field(wrapper, 'phone').setValue(PHONE))
        ],
        ['before', (wrapper) => field(wrapper, 'phone').setValue(PHONE).then(switchToItalian)]
    ])('keeps the words typed %s the switch, with Save open', (_, act) =>
        openSignedIn().then((wrapper) =>
            act(wrapper)
                // A later read of the account (a panel's, another door's) must not read as a change.
                .then(() => useAccountProfileStore().fetchProfile(true))
                .then(flushPromises)
                .then(() => {
                    expect(field(wrapper, 'phone').element.value).toBe(PHONE);
                    expect(wrapper.find('[data-test=profile-reload-latest]').exists()).toBe(false);
                    expect(wrapper.find('[data-test=profile-form-error]').exists()).toBe(false);
                    expect(
                        wrapper.get('button[type=submit]').attributes('disabled')
                    ).toBeUndefined();
                })
        )
    );

    it('leaves the form as it is for a draft language, which is saved nowhere', () =>
        openSignedIn().then((wrapper) =>
            field(wrapper, 'phone')
                .setValue(PHONE)
                .then(() => {
                    drafts.add('it');
                    return loadLocale('it');
                })
                .then(flushPromises)
                .then(() => wrapper.get('form').trigger('submit'))
                .then(flushPromises)
                .then(() => {
                    expect(writes()).toEqual([{ phone: PHONE }]);
                })
        ));

    it('leaves the form as it is when the switch lands while a save travels', () => {
        const write = Promise.withResolvers<undefined>();
        return openSignedIn(write.promise).then((wrapper) =>
            field(wrapper, 'phone')
                .setValue(PHONE)
                .then(() => wrapper.get('form').trigger('submit'))
                .then(flushPromises)
                .then(() => loadLocale('it'))
                .then(flushPromises)
                .then(() => {
                    write.resolve(undefined);
                    return flushPromises();
                })
                .then(() => field(wrapper, 'phone').setValue(`${PHONE}1`))
                .then(() => wrapper.get('form').trigger('submit'))
                .then(flushPromises)
                .then(() => {
                    expect(writes()).toEqual([{ phone: PHONE }, { phone: `${PHONE}1` }]);
                })
        );
    });
});

/** Waits until the late reads have answered and the page has drawn them. */
const settle = (): Promise<unknown> =>
    new Promise((resolve) => setTimeout(resolve, 30)).then(flushPromises);

/** Whether Save can be pressed. */
const saveOpen = (wrapper: ReturnType<typeof mountPage>) =>
    wrapper.get('button[type=submit]').attributes('disabled') === undefined;

/**
 * Signed in on the page, a new username typed. Reads answer a few milliseconds late, as a server
 * does; a `PATCH` is stored or not, then answered with `status` (`0`: no answer at all).
 */
const typedAgainst = (status: number, stores: boolean) => {
    stored = USER;
    vi.mocked(orvalMutator).mockImplementation(
        (config: { url?: string; method?: string; data?: unknown }) => {
            const answer = (body: unknown) => parseOrvalFixture(config.method, config.url, body);
            if (config.method !== 'PATCH')
                return new Promise((resolve) =>
                    setTimeout(() => resolve(answer(accountView(stored, []))), 5)
                );
            if (stores) stored = { ...stored, ...onWire(config.data) };
            // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
            return Promise.reject(aProblem(status, []));
        }
    );
    signInForTest();
    const wrapper = mountPage();
    return settle()
        .then(() => field(wrapper, 'username').setValue('ada2'))
        .then(() => wrapper);
};

const press = (wrapper: ReturnType<typeof mountPage>) =>
    wrapper.get('form').trigger('submit').then(settle);

describe('Profile — a save that may or may not have been stored', () => {
    it.each([0, 412, 502, 504])(
        'tells a save as saved when it was stored and answered %i',
        (status) =>
            typedAgainst(status, true).then((wrapper) =>
                press(wrapper).then(() => {
                    expect(useNotificationsStore().history.map(({ message }) => message)).toContain(
                        i18n.global.t('profile-page.success-update')
                    );
                    expect(wrapper.find('[data-test=profile-form-error]').exists()).toBe(false);
                    expect(wrapper.find('[data-test=profile-reload-latest]').exists()).toBe(false);
                })
            )
    );

    it('reads the profile again after no answer, and keeps the words with Save open', () =>
        typedAgainst(0, false).then((wrapper) => {
            const readsBefore = profileReads();
            return press(wrapper).then(() => {
                expect(profileReads()).toBe(readsBefore + 1);
                expect(field(wrapper, 'username').element.value).toBe('ada2');
                expect(saveOpen(wrapper)).toBe(true);
            });
        }));

    it('locks Save when a re-read brings the value the server refused from here', () =>
        typedAgainst(500, false).then((wrapper) =>
            press(wrapper)
                .then(() => field(wrapper, 'username').setValue('ada3'))
                .then(() => {
                    stored = { ...USER, username: 'ada2' };
                    return useAccountProfileStore().fetchProfile(true);
                })
                .then(settle)
                .then(() => {
                    expect(field(wrapper, 'username').element.value).toBe('ada3');
                    expect(saveOpen(wrapper)).toBe(false);
                })
        ));
});
