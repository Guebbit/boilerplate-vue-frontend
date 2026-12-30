/**
 * @module
 * Mounts the real profile page for the record-edit form's own behaviour: what an ordinary save
 * sends over `PATCH /account` and, deliberately, what it leaves out. Every sibling panel
 * (`ProfileAvatar`, ...) is stubbed — each fetches its own data on mount and has its own test
 * file; this one is scoped to the form `Profile.vue` owns directly.
 */
import { afterEach, describe, expect, it, beforeEach, onTestFinished, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import Profile from '../views/Profile.vue';
import { orvalMutator } from '@/infrastructure/http';
import { i18n, loadLocale, supportedLanguages } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { defineComponent, h } from 'vue';
import type { Component, Ref } from 'vue';
import { SLOTS_KEY } from '@/kernel/slots';
import * as schemas from '@api/schemas';
import {
    contractRequest,
    parseOrvalFixture
} from '../../../../tests/support/unit/orval-fixture-schema.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { asStub } from '../../../../tests/support/stub.ts';
import { accountView } from '../../../../tests/support/unit/account-view.ts';
import { deleteCookie, getCookie, setCookie } from '@guebbit/js-toolkit';
import { useAnalyticsConsentStore } from '@/infrastructure/analytics-consent.ts';

wireModulesIntoCore();

/**
 * The arguments the page gave the leave guard, captured from the mocked composable.
 */
const guard = vi.hoisted(() => ({ isDirty: undefined as undefined | Ref<boolean> }));

vi.mock('@/ui/composables/use-leave-guard.ts', () => ({
    useLeaveGuard: (isDirty: Ref<boolean>) => {
        guard.isDirty = isDirty;
        return { markSaved: () => undefined };
    }
}));

/**
 * The real app router — child panels (sessions, addresses) resolve links through it.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * A representative record, the shape `GET /account` answers with.
 */
const USER = {
    id: 'u1',
    username: 'ada',
    email: 'ada@example.com',
    role: 'customer',
    analyticsConsent: false
};

/**
 * Responses per endpoint, rebuilt for each test. `PATCH /account` echoes back whatever the test
 * put here rather than the request body, same as the real API: what the FORM sent is asserted
 * separately, off the mock's own call log.
 */
let responses: Record<string, unknown>;

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) => {
        const key = `${config.method?.toUpperCase()} ${config.url}`;
        return Promise.resolve(parseOrvalFixture(config.method, config.url, responses[key]));
    })
}));

/**
 * The most recent `PATCH /account` call's raw config, exactly as the store built it — before
 * axios serializes it, which is why an absent field is asserted with `JSON.stringify` below rather
 * than `in`: the store always builds the key, `undefined`-valued, and only serialization drops it.
 */
const lastAccountPatch = () =>
    vi
        .mocked(orvalMutator)
        .mock.calls.map((call) => call[0] as { url: string; method?: string; data: unknown })
        .findLast((call) => call.method?.toUpperCase() === 'PATCH' && call.url === '/account');

/**
 * The calls `orvalMutator` has received for one endpoint — the assertion for the pending-email
 * actions, whose calls carry no body worth inspecting.
 *
 * @param method - HTTP verb, any case
 * @param url - the endpoint's path
 */
const callsTo = (method: string, url: string) =>
    vi
        .mocked(orvalMutator)
        .mock.calls.filter(
            (call) =>
                (call[0] as { url: string; method?: string }).method?.toUpperCase() ===
                    method.toUpperCase() && (call[0] as { url: string }).url === url
        );

/**
 * Whether `cancelPendingEmail` reached its own endpoint.
 */
const calledCancelPendingEmail = () => callsTo('DELETE', '/account/email-change').length > 0;

/**
 * Mounts the real page, every decorative sibling panel stubbed out — each owns its own fetch and
 * its own test file.
 *
 * @param contributions - what other modules put in the `profile-sections` slot (none by default)
 */
const mountProfile = (contributions: Component[] = []) =>
    mount(Profile, {
        global: {
            plugins: [router, vuetify, i18n],
            provide: { [SLOTS_KEY as symbol]: { 'profile-sections': contributions } },
            stubs: {
                ProfileAvatar: true,
                ProfilePasswordChange: true,
                ProfileTwoFactor: true,
                ProfileConnectedAccounts: true,
                ProfileSessions: true,
                ProfileAbout: true,
                ProfilePermissions: true,
                ProfileExportData: true,
                ProfileDeleteAccount: true
            }
        }
    });

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    responses = {
        'GET /account': accountView(USER),
        'PATCH /account': USER,
        'POST /account/email-change': accountView(USER),
        'DELETE /account/email-change': undefined,
        'POST /account/email-change/resend': { resendAfter: 60 }
    };
    return loadLocale('en').then(() => router.push('/en/profile').then(() => router.isReady()));
});

describe('the GDPR analytics-consent switch', () => {
    it('sends the new value when the visitor flips it, and nothing else changes', () => {
        const wrapper = mountProfile();

        return flushPromises()
            .then(() => wrapper.get('[data-test=profile-analytics-consent] input').setValue(true))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                const patch = lastAccountPatch();
                expect(contractRequest(schemas.UpdateAccountBody, patch?.data)).toMatchObject({
                    analyticsConsent: true
                });
            });
    });

    it('leaves the field out of the PATCH body entirely when the visitor never touches it', () => {
        /**
         * The trap this pins: absent must mean "leave alone", so an ordinary save of some OTHER
         * field must not carry a stale `analyticsConsent: false` as if it were a fresh choice.
         */
        const wrapper = mountProfile();

        return flushPromises()
            .then(() => wrapper.get('input[type=tel]').setValue('+1 555 0100'))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                const patch = lastAccountPatch();
                /**
                 * Never over the wire: JSON.stringify drops an `undefined`-valued key, which is
                 * exactly the "leave alone" PATCH semantics `UpdateAccountRequest` documents.
                 */
                expect(JSON.stringify(patch?.data)).not.toContain('analyticsConsent');
            });
    });

    it('is not dirty after flipping the switch back to the loaded value', () => {
        const wrapper = mountProfile();

        return flushPromises()
            .then(() => wrapper.get('[data-test=profile-analytics-consent] input').setValue(true))
            .then(() => wrapper.get('[data-test=profile-analytics-consent] input').setValue(false))
            .then(() => {
                expect(wrapper.get('button[type=submit]').attributes('disabled')).toBeDefined();
            });
    });
});

/**
 * The page with a browser that said yes, and an account holding the given answer.
 *
 * @param analyticsConsent - what the account record holds
 */
const mountWithBrowserYes = (analyticsConsent: boolean) => {
    setCookie('analyticsConsent', 'granted', { path: '/' });
    responses['GET /account'] = accountView({ ...USER, analyticsConsent });
    const wrapper = mountProfile();
    return flushPromises().then(() => wrapper);
};

/**
 * The account says no and this browser still says yes: said by the switch, from the saved answer.
 */
describe('the line under the statistics switch', () => {
    const LINE = '[data-test=profile-consent-disagreement]';
    const BUTTON = '[data-test=profile-consent-deny-browser]';
    const SWITCH = '[data-test=profile-analytics-consent] input';

    afterEach(() => deleteCookie('analyticsConsent'));

    it('says so, and "Say no here too" writes this browser only', () =>
        mountWithBrowserYes(false).then((wrapper) => {
            expect(wrapper.get(LINE).text()).toContain(
                'Your account says no. This browser still says yes for when you are signed out.'
            );
            return wrapper
                .get(BUTTON)
                .trigger('click')
                .then(flushPromises)
                .then(() => {
                    expect(wrapper.find(LINE).exists()).toBe(false);
                    expect(getCookie('analyticsConsent')).toBe('denied');
                    expect(lastAccountPatch()).toBeUndefined();
                });
        }));

    it('is announced, by a region that outlives it', () =>
        mountWithBrowserYes(false).then((wrapper) => {
            const region = wrapper.get(LINE).element.parentElement!;
            expect(region.getAttribute('role')).toBe('status');
            return wrapper
                .get(BUTTON)
                .trigger('click')
                .then(flushPromises)
                .then(() => {
                    expect(region.parentElement).not.toBeNull();
                });
        }));

    it.each([
        ['moves to the switch when the pressed button held it', BUTTON, SWITCH],
        ['stays where it is when the button did not hold it', 'input[type=tel]', 'input[type=tel]']
    ])('the focus %s', (_case, focused, expected) =>
        mountWithBrowserYes(false).then((wrapper) => {
            // Only an element in the page takes the focus.
            document.body.append(wrapper.get('#profile-page').element);
            onTestFinished(() => wrapper.unmount());
            wrapper.get<HTMLElement>(focused).element.focus();
            return wrapper
                .get(BUTTON)
                .trigger('click')
                .then(flushPromises)
                .then(() => {
                    expect(document.activeElement).toBe(wrapper.get(expected).element);
                });
        })
    );

    it('stays after "Leave it" was pressed in the banner', () =>
        mountWithBrowserYes(false).then((wrapper) => {
            useAnalyticsConsentStore().keepBrowserYes();
            return flushPromises().then(() => {
                expect(wrapper.find(LINE).exists()).toBe(true);
            });
        }));

    it('reads the saved answer, not a flip that was not saved', () =>
        mountWithBrowserYes(true).then((wrapper) =>
            wrapper
                .get('[data-test=profile-analytics-consent] input')
                .setValue(false)
                .then(flushPromises)
                .then(() => {
                    expect(wrapper.find(LINE).exists()).toBe(false);
                })
        ));
});

/**
 * The email is not a field of the details form: `PATCH /account` refuses one, and a change starts
 * at its own form and door, `POST /account/email-change`. The notice's UI and the two writes are
 * pinned in one file since they are the same mechanism proven from two ends.
 */
describe('the email field, and a pending change', () => {
    it('omits email from the PATCH body on an ordinary save that leaves it untouched', () => {
        const wrapper = mountProfile();

        return flushPromises()
            .then(() => wrapper.get('input[type=tel]').setValue('+1 555 0100'))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                const patch = lastAccountPatch();
                // The contract refuses an `email` on this body, so a save must never carry one.
                expect(JSON.stringify(patch?.data)).not.toContain('"email"');
            });
    });

    it('asks for the change at its own door, and not through the details save', () => {
        const wrapper = mountProfile();

        return flushPromises()
            .then(() =>
                wrapper.get('[data-test=profile-new-email] input').setValue('new@example.com')
            )
            .then(() => wrapper.get('[data-test=email-change-form]').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                const [call] = callsTo('POST', '/account/email-change');
                expect(
                    contractRequest(
                        schemas.RequestEmailChangeBody,
                        (call?.[0] as { data: unknown }).data
                    )
                ).toEqual({ email: 'new@example.com' });
                expect(lastAccountPatch()).toBeUndefined();
            });
    });

    it('answers a refused request in place, beside the form', () => {
        const wrapper = mountProfile();

        return flushPromises()
            .then(() =>
                wrapper.get('[data-test=profile-new-email] input').setValue('taken@example.com')
            )
            .then(() => {
                vi.mocked(orvalMutator).mockRejectedValueOnce(
                    aProblem(409, [
                        { code: 'EMAIL_ALREADY_USED', message: 'Email was already used.' }
                    ])
                );
                return wrapper.get('[data-test=email-change-form]').trigger('submit');
            })
            .then(flushPromises)
            .then(() => {
                expect(wrapper.get('[data-test=pending-email-error]').text()).toContain(
                    'Email was already used.'
                );
            });
    });

    it.each([
        ['a lost answer', aProblem(0, []), ''],
        [
            'a 409 that says one is waiting',
            aProblem(409, [
                { code: 'EMAIL_CHANGE_ALREADY_PENDING', message: 'That address is waiting.' }
            ]),
            'That address is waiting.'
        ],
        [
            'a 429 that says to wait',
            aProblem(429, [{ code: 'EMAIL_CHANGE_TOO_SOON', message: 'Wait a moment.' }]),
            'Wait a moment.'
        ]
    ])('offers Resend and Cancel after %s', (_name, problem, words) => {
        const wrapper = mountProfile();

        return flushPromises()
            .then(() =>
                wrapper.get('[data-test=profile-new-email] input').setValue('new@example.com')
            )
            .then(() => {
                // The request was taken before the answer went astray.
                responses['GET /account'] = accountView({
                    ...USER,
                    pendingEmail: 'new@example.com'
                });
                vi.mocked(orvalMutator).mockRejectedValueOnce(problem);
                return wrapper.get('[data-test=email-change-form]').trigger('submit');
            })
            .then(flushPromises)
            .then(() => {
                expect(wrapper.find('[data-test=pending-email-resend]').exists()).toBe(true);
                expect(wrapper.find('[data-test=pending-email-cancel]').exists()).toBe(true);
                // A refusal keeps the server's words; a lost answer that is taken as done says none.
                const shown = wrapper.findAll('[data-test=pending-email-error]');
                expect(shown.map((error) => error.text()).join('')).toBe(words);
            });
    });

    it('shows a frozen address change in the server’s own words', () => {
        const wrapper = mountProfile();
        const message =
            "Your email address was changed recently, so it can't be changed again until December 31, 2026.";

        return flushPromises()
            .then(() =>
                wrapper.get('[data-test=profile-new-email] input').setValue('next@example.com')
            )
            .then(() => {
                vi.mocked(orvalMutator).mockRejectedValueOnce(
                    aProblem(409, [{ code: 'EMAIL_CHANGE_FROZEN', message }])
                );
                return wrapper.get('[data-test=email-change-form]').trigger('submit');
            })
            .then(flushPromises)
            .then(() => {
                expect(wrapper.get('[data-test=pending-email-error]').text()).toContain(message);
            });
    });

    it('shows no pending-email notice when none is parked', () => {
        const wrapper = mountProfile();

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=pending-email-notice]').exists()).toBe(false);
        });
    });

    it('shows the parked address, and resend calls its own endpoint and nothing else', () => {
        responses['GET /account'] = accountView({ ...USER, pendingEmail: 'new@example.com' });
        const wrapper = mountProfile();

        return flushPromises()
            .then(() => {
                const notice = wrapper.get('[data-test=pending-email-notice]');
                expect(notice.text()).toContain('new@example.com');
                return wrapper.get('[data-test=pending-email-resend]').trigger('click');
            })
            .then(flushPromises)
            .then(() => {
                expect(callsTo('POST', '/account/email-change/resend')).toHaveLength(1);
                // Neither a cancel nor a fresh request: those would mail the OLD address again.
                expect(calledCancelPendingEmail()).toBe(false);
                expect(lastAccountPatch()).toBeUndefined();
                expect(wrapper.find('[data-test=pending-email-error]').exists()).toBe(false);
            });
    });

    it('locks the resend button and counts down the server resendAfter, then re-enables it', () => {
        vi.useFakeTimers();
        responses['GET /account'] = accountView({ ...USER, pendingEmail: 'new@example.com' });
        const wrapper = mountProfile();
        const resend = () => wrapper.get('[data-test=pending-email-resend]');

        return flushPromises()
            .then(() => resend().trigger('click'))
            .then(flushPromises)
            .then(() => {
                expect(resend().text()).toBe('Resend in 60s');
                expect(resend().attributes('disabled')).toBeDefined();
                return vi.advanceTimersByTimeAsync(10_000);
            })
            .then(() => {
                expect(resend().text()).toBe('Resend in 50s');
                return vi.advanceTimersByTimeAsync(50_000);
            })
            .then(() => {
                expect(resend().text()).toBe('Resend');
                expect(resend().attributes('disabled')).toBeUndefined();
            })
            .finally(() => vi.useRealTimers());
    });

    it('says why in place when the resend is refused inside the cooldown', () => {
        responses['GET /account'] = accountView({ ...USER, pendingEmail: 'new@example.com' });
        const wrapper = mountProfile();

        return flushPromises()
            .then(() => {
                vi.mocked(orvalMutator).mockRejectedValueOnce(
                    aProblem(429, [
                        {
                            code: 'EMAIL_VERIFY_RESEND_TOO_SOON',
                            message: 'A verification email was just sent. Please wait a moment.',
                            details: { retryAfter: 42 }
                        }
                    ])
                );
                return wrapper.get('[data-test=pending-email-resend]').trigger('click');
            })
            .then(flushPromises)
            .then(() => {
                expect(wrapper.get('[data-test=pending-email-error]').text()).toContain(
                    'just sent'
                );
                /**
                 * The 429's own `retryAfter` is what the button counts down: the first press right
                 * after the change was requested lands inside the cooldown its mail started.
                 */
                expect(wrapper.get('[data-test=pending-email-resend]').text()).toBe(
                    'Resend in 42s'
                );
                expect(
                    wrapper.get('[data-test=pending-email-resend]').attributes('disabled')
                ).toBeDefined();
                // The change is still pending: a refused resend touches nothing.
                expect(wrapper.find('[data-test=pending-email-notice]').exists()).toBe(true);
            });
    });

    it('cancel calls DELETE /account/email-change, its own dedicated endpoint', () => {
        responses['GET /account'] = accountView({ ...USER, pendingEmail: 'new@example.com' });
        const wrapper = mountProfile();

        return flushPromises()
            .then(() => wrapper.get('[data-test=pending-email-cancel]').trigger('click'))
            .then(flushPromises)
            .then(() => {
                expect(calledCancelPendingEmail()).toBe(true);
            });
    });

    it('a double click on resend sends only one request', () => {
        responses['GET /account'] = accountView({ ...USER, pendingEmail: 'new@example.com' });
        const wrapper = mountProfile();

        return flushPromises()
            .then(() => {
                const button = wrapper.get('[data-test=pending-email-resend]');
                /**
                 * Neither `.trigger()` call is awaited before the next: both click handlers run
                 * synchronously back to back, before the first request's promise ever settles —
                 * exactly the race a `disabled` bound only after the promise resolves would miss.
                 */
                return Promise.all([button.trigger('click'), button.trigger('click')]);
            })
            .then(flushPromises)
            .then(() => {
                expect(callsTo('POST', '/account/email-change/resend')).toHaveLength(1);
            });
    });

    it('a double click on cancel sends only one DELETE', () => {
        responses['GET /account'] = accountView({ ...USER, pendingEmail: 'new@example.com' });
        const wrapper = mountProfile();

        return flushPromises()
            .then(() => {
                const button = wrapper.get('[data-test=pending-email-cancel]');
                return Promise.all([button.trigger('click'), button.trigger('click')]);
            })
            .then(flushPromises)
            .then(() => {
                const deletes = callsTo('DELETE', '/account/email-change');
                expect(deletes).toHaveLength(1);
            });
    });
});

/**
 * Regression for the bug this pins: the details form used to send back the ALREADY-LOADED
 * `imageUrl` on every save, since the field lived in the form model like any other. That silently
 * overwrote whatever `ProfileAvatar.vue`'s own request had just written — including a concurrent
 * avatar change — and left the record pointing at a file the backend then deleted as orphaned.
 * Only `ProfileAvatar.vue` (stubbed out here) may ever write `imageUrl`.
 */
describe('the image field', () => {
    it('never includes imageUrl in an ordinary details save, loaded or not', () => {
        responses['GET /account'] = accountView({
            ...USER,
            imageUrl: 'https://cdn.example.com/avatars/ada.png'
        });
        const wrapper = mountProfile();

        return flushPromises()
            .then(() => wrapper.get('input[type=tel]').setValue('+1 555 0100'))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                const patch = lastAccountPatch();
                /**
                 * Not merely falsy: the KEY itself must be absent, the same "absent means
                 * untouched" proof the email and consent fields above pin.
                 */
                expect(JSON.stringify(patch?.data)).not.toContain('imageUrl');
            });
    });
});

/**
 * `''` is what a hand-cleared field holds, and `UpdateAccountBody` refuses it with a live 422:
 * `null` is the contract's spelling of "clear". A field that was never set stays omitted.
 */
describe('clearing the phone and website', () => {
    it('sends null for a phone and website the visitor cleared', () => {
        responses['GET /account'] = accountView({
            ...USER,
            phone: '+15550100',
            website: 'https://ada.example.com'
        });
        const wrapper = mountProfile();

        return flushPromises()
            .then(() => wrapper.get('input[type=tel]').setValue(''))
            .then(() => wrapper.get('input[type=url]').setValue(''))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(
                    contractRequest(schemas.UpdateAccountBody, lastAccountPatch()?.data)
                ).toMatchObject({
                    phone: null,
                    website: null
                });
            });
    });

    it('omits both when the profile never had them', () => {
        const wrapper = mountProfile();

        return flushPromises()
            .then(() => wrapper.get('[data-test=profile-analytics-consent] input').setValue(true))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                const sent = JSON.stringify(lastAccountPatch()?.data);
                expect(sent).not.toContain('phone');
                expect(sent).not.toContain('website');
            });
    });
});

describe('a website that is not an http(s) address', () => {
    it('is told under the field, and nothing is sent', () => {
        const wrapper = mountProfile();

        return flushPromises()
            .then(() => wrapper.get('input[type=url]').setValue('pia.com'))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(wrapper.get('[data-test=profile-website]').text()).toContain(
                    'Enter a valid URL'
                );
                expect(lastAccountPatch()).toBeUndefined();
            });
    });
});

describe('the leave guard', () => {
    it('reads clean after the load, dirty after an edit, and clean again after a save', () => {
        const wrapper = mountProfile();

        return flushPromises()
            .then(() => {
                expect(guard.isDirty?.value).toBe(false);
                return wrapper.get('[data-test=profile-analytics-consent] input').setValue(true);
            })
            .then(() => {
                expect(guard.isDirty?.value).toBe(true);
                return wrapper.get('form').trigger('submit');
            })
            .then(flushPromises)
            .then(() => {
                expect(guard.isDirty?.value).toBe(false);
            });
    });
});

describe('the profile-sections slot', () => {
    /** A panel a sibling module would contribute. */
    const ContributedPanel = defineComponent({
        render: () => h('section', { 'data-test': 'contributed-panel' })
    });

    it('renders every panel a module contributes, inside the page', () => {
        const wrapper = mountProfile([ContributedPanel]);

        return flushPromises().then(() => {
            expect(wrapper.findAll('[data-test=contributed-panel]')).toHaveLength(1);
        });
    });

    it('renders no extra panel when no module contributes one', () => {
        const wrapper = mountProfile();

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=contributed-panel]').exists()).toBe(false);
        });
    });
});

/**
 * Signs a person in, so the page knows who is saving.
 *
 * @param id - the viewer's id
 */
const become = (id: string) =>
    useSessionStore().setViewer(asStub<SessionViewer>({ id, email: `${id}@x.y` }));

/**
 * Starts a save the server holds back.
 *
 * @returns the held answer, the page and the route's `replace` spy
 */
const startHeldSave = () => {
    responses['GET /account'] = accountView({ ...USER, id: 'a' });
    become('a');
    const held = Promise.withResolvers<unknown>();
    const replace = vi.spyOn(router, 'replace');
    const wrapper = mountProfile();

    return flushPromises()
        .then(() => {
            vi.mocked(orvalMutator).mockImplementationOnce(() => held.promise);
            replace.mockClear();
            return wrapper.get('input[type=tel]').setValue('+1 555 0100');
        })
        .then(() => wrapper.get('form').trigger('submit'))
        .then(() => ({ held, wrapper, replace }));
};

/**
 * A save is a promise that outlives the page: when the person who pressed it has left, its answer
 * is for nobody here, and must not toast, re-baseline the form or move the route for the next person.
 */
describe('a save answered after the person changed', () => {
    it('toasts and follows the saved language when the same person is still here', () =>
        startHeldSave().then(({ held, replace }) => {
            responses['GET /account'] = accountView({ ...USER, id: 'a', locale: 'it' });
            held.resolve(parseOrvalFixture('PATCH', '/account', { ...USER, id: 'a' }));

            return flushPromises().then(() => {
                expect(useNotificationsStore().messages).toHaveLength(1);
                expect(replace).toHaveBeenCalled();
            });
        }));

    it('does nothing when it resolves for someone else: no toast, no new language, their record', () =>
        startHeldSave().then(({ held, wrapper, replace }) => {
            responses['GET /account'] = accountView({ ...USER, id: 'b', locale: 'it' });
            become('b');
            held.resolve(parseOrvalFixture('PATCH', '/account', { ...USER, id: 'b' }));

            return flushPromises().then(() => {
                expect(useNotificationsStore().messages.map(({ message }) => message)).toEqual([]);
                expect(replace).not.toHaveBeenCalled();
                // Another account's record replaces the form: nothing typed for `a` can be saved.
                expect(wrapper.get<HTMLInputElement>('input[type=tel]').element.value).toBe('');
                expect(wrapper.get('button[type=submit]').attributes('disabled')).toBeDefined();
            });
        }));

    it.each([
        ['a 422', aProblem(422, [{ code: 'VALIDATION_FAILED', message: 'Invalid' }])],
        ['a 412', aProblem(412, [{ code: 'PRECONDITION_FAILED', message: 'Stale' }])]
    ])('shows nothing when %s arrives for someone else', (_name, problem) =>
        startHeldSave().then(({ held, wrapper }) => {
            responses['GET /account'] = accountView({ ...USER, id: 'b' });
            become('b');
            held.reject(problem);

            return flushPromises().then(() => {
                expect(wrapper.find('[data-test=profile-form-error]').exists()).toBe(false);
                expect(wrapper.find('[data-test=profile-reload-latest]').exists()).toBe(false);
            });
        })
    );
});

describe('the language list', () => {
    /** One the API added at runtime has no `generic.<code>` entry. */
    it('names a language that has no dictionary entry, never the raw key', () => {
        supportedLanguages.push('fr');
        onTestFinished(() => {
            supportedLanguages.splice(supportedLanguages.indexOf('fr'), 1);
        });
        const wrapper = mountProfile();

        return flushPromises().then(() => {
            const select = wrapper
                .findAllComponents({ name: 'VSelect' })
                .find((candidate) => candidate.attributes('data-test') === 'profile-language');
            expect(select?.props('items')).toContainEqual({ value: 'fr', title: 'French' });
        });
    });
});
