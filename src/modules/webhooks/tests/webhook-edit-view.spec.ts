/**
 * @module
 * Mounts the real subscription-edit page against a real, memory-history router: what it sends
 * when a `description` the visitor clears has to become `null` (the PATCH rule: an empty string is
 * invalid, `null` clears), and what it sends when the field is left untouched; there the record
 * comes from the store's own cache, seeded by hand. The unsaved-words cases run the real watcher
 * and store over a mocked API.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import { computed, ref } from 'vue';
import { getWebhookSubscription, listWebhookEvents, updateWebhookSubscription } from '@api';
import { queryClient } from '@/infrastructure/query-client.ts';
import WebhookEdit from '../views/WebhookEdit.vue';
import { useWebhooksStore } from '../store';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import type { WebhookEventCatalogEntry, WebhookSubscription } from '@types';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { asStub } from '../../../../tests/support/stub.ts';

import {
    contractRequest,
    contractResponse
} from '../../../../tests/support/unit/orval-fixture-schema.ts';
import * as schemas from '@api/schemas';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';
import { useSessionStore } from '@/infrastructure/session.ts';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    getWebhookSubscription: vi.fn(),
    listWebhookEvents: vi.fn(),
    updateWebhookSubscription: vi.fn()
}));

/**
 * The real app router, scoped to the modules this suite enables.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * Stands in for Vuetify's multi-select — same stub `webhook-create-view.spec.ts` uses.
 */
const V_SELECT_STUB = {
    props: ['modelValue'],
    emits: ['update:modelValue'],
    template: "<select multiple @change=\"$emit('update:modelValue', ['note.published'])\" />"
};

/** The record every test loads and edits, carrying a description to clear. */
const SUBSCRIPTION: WebhookSubscription = {
    id: 'sub-1',
    url: 'https://hooks.example.com/in',
    description: 'Orders feed',
    eventTypes: ['note.published'],
    enabled: true,
    consecutiveFailures: 0,
    secretIds: ['sec-1'],
    retiringSecrets: [],
    actions: {
        update: true,
        delete: true,
        enable: false,
        disable: true,
        createSecret: true,
        deleteSecret: false,
        readSecret: false
    },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
};

/**
 * Mounts the page for `sub-1`, seeding the store's cache by hand — the way the page's own load
 * would leave it.
 *
 * @returns The wrapper, the spied `updateSubscription` and the watcher's `refetch`.
 */
const mountPage = () => {
    const store = useWebhooksStore();
    store.addSubscriptionRecord({ ...SUBSCRIPTION });
    const refetch = vi.fn().mockResolvedValue(SUBSCRIPTION);
    vi.spyOn(store, 'watchSubscription').mockReturnValue(
        asStub<ReturnType<typeof store.watchSubscription>>({
            data: computed(() => store.getSubscription(SUBSCRIPTION.id)),
            error: ref(),
            refetch
        })
    );
    vi.spyOn(store, 'fetchEventCatalog').mockResolvedValue(undefined);
    const update = vi.spyOn(store, 'updateSubscription').mockResolvedValue(SUBSCRIPTION);

    const wrapper = mount(WebhookEdit, {
        props: { id: SUBSCRIPTION.id },
        attachTo: document.body,
        global: {
            plugins: [router, vuetify, i18n],
            stubs: { VSelect: V_SELECT_STUB }
        }
    });
    return { wrapper, update, refetch };
};

beforeEach(() => {
    setActivePinia(createPinia());
    document.body.replaceChildren();
    return loadLocale('en').then(() =>
        router
            .push(`/en/webhooks/subscriptions/${SUBSCRIPTION.id}/edit`)
            .then(() => router.isReady())
    );
});

describe('WebhookEdit', () => {
    it('sends null for a description the visitor cleared, never the empty string', () => {
        const { wrapper, update } = mountPage();

        return wrapper
            .get('[data-test=webhook-description] input')
            .setValue('')
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(update).toHaveBeenCalledTimes(1);
                expect(update.mock.calls[0][0]).toBe(SUBSCRIPTION.id);
                expect(
                    contractRequest(schemas.UpdateWebhookSubscriptionBody, update.mock.calls[0][1])
                ).toEqual({ description: null });
            });
    });

    it('leaves the description out when the field was left alone', () => {
        const { wrapper, update } = mountPage();

        return wrapper
            .get('form')
            .trigger('submit')
            .then(flushPromises)
            .then(() => {
                expect(update).toHaveBeenCalledTimes(1);
                expect(
                    contractRequest(schemas.UpdateWebhookSubscriptionBody, update.mock.calls[0][1])
                ).toEqual({});
            });
    });

    it('says the record moved on a 412, offers to reload, and re-reads on request', () => {
        const { wrapper, update, refetch } = mountPage();
        update.mockRejectedValue(
            aProblem(412, [{ code: 'PRECONDITION_FAILED', message: 'Precondition failed' }])
        );

        return wrapper
            .get('form')
            .trigger('submit')
            .then(flushPromises)
            .then(() => wrapper.get('[data-test=webhook-reload-latest]').trigger('click'))
            .then(flushPromises)
            .then(() => {
                expect(refetch).toHaveBeenCalledOnce();
            });
    });

    it('has no on/off switch, and never sends `enabled`', () => {
        const { wrapper, update } = mountPage();

        expect(wrapper.find('[data-test=webhook-enabled]').exists()).toBe(false);
        return wrapper
            .get('[data-test=webhook-description] input')
            .setValue('Renamed')
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(update.mock.calls[0][1]).not.toHaveProperty('enabled');
            });
    });
});

/**
 * Words typed and not saved, against a colleague who saved first: the real watcher and store, so a
 * read made behind the open form is the one the page sees.
 */
describe('WebhookEdit, words not saved yet', () => {
    /** What the fake server holds. */
    let remote = SUBSCRIPTION;

    beforeEach(() => {
        remote = SUBSCRIPTION;
        queryClient.clear();
        // A few milliseconds late, as a server would be: answered at once, the toolkit drops the
        // re-read and the loss goes unseen.
        vi.mocked(getWebhookSubscription).mockImplementation(
            () => new Promise((resolve) => setTimeout(() => resolve(remote), 5))
        );
        vi.mocked(updateWebhookSubscription).mockRejectedValue(
            aProblem(412, [{ code: 'PRECONDITION_FAILED', message: 'Precondition failed' }])
        );
    });

    /** The page, loaded, with a new description typed and not saved. */
    const typed = () => {
        vi.spyOn(useWebhooksStore(), 'fetchEventCatalog').mockResolvedValue(undefined);
        const wrapper = mount(WebhookEdit, {
            props: { id: SUBSCRIPTION.id },
            global: { plugins: [router, vuetify, i18n], stubs: { VSelect: V_SELECT_STUB } }
        });
        return settle()
            .then(() => wrapper.get('[data-test=webhook-description] input').setValue('MINE'))
            .then(() => wrapper);
    };

    /** The page `typed` mounted. */
    type Page = Awaited<ReturnType<typeof typed>>;

    /** Waits until nothing is in flight and the page has drawn what came back. */
    const settle = (): Promise<void> =>
        new Promise((resolve) => setTimeout(resolve, 20))
            .then(flushPromises)
            .then(() =>
                queryClient.isFetching() + queryClient.isMutating() > 0 ? settle() : undefined
            );

    /** A colleague saves, and the page reads again, as a window focus does. */
    const colleagueSaves = (changes: Partial<WebhookSubscription>) => {
        remote = { ...remote, ...changes };
        return queryClient.invalidateQueries().then(settle);
    };

    const description = (wrapper: Page) =>
        wrapper.get<HTMLInputElement>('[data-test=webhook-description] input').element.value;

    const saveLocked = (wrapper: Page) =>
        wrapper.get('button[type=submit]').attributes('disabled') !== undefined;

    const reload = (wrapper: Page) =>
        wrapper.get('[data-test=webhook-reload-latest]').trigger('click').then(settle);

    it('keeps them, with Save locked, when the save is refused as stale', () =>
        typed().then((wrapper) => {
            remote = { ...remote, description: 'THEIRS' };
            // The store reads the record again after a failed write, a moment later.
            return wrapper
                .get('form')
                .trigger('submit')
                .then(settle)
                .then(() => {
                    expect(description(wrapper)).toBe('MINE');
                    expect(saveLocked(wrapper)).toBe(true);
                    expect(wrapper.find('[data-test=webhook-reload-latest]').exists()).toBe(true);
                });
        }));

    it('keeps them, still locked, when "Reload latest" fails', () =>
        typed().then((wrapper) =>
            colleagueSaves({ description: 'THEIRS' })
                .then(() => {
                    vi.mocked(getWebhookSubscription).mockRejectedValue(new Error('no answer'));
                    return reload(wrapper);
                })
                .then(() => {
                    expect(description(wrapper)).toBe('MINE');
                    expect(saveLocked(wrapper)).toBe(true);
                    expect(wrapper.find('[data-test=webhook-reload-latest]').exists()).toBe(true);
                })
        ));

    it('shows the colleague’s words on "Reload latest", and unlocks Save', () =>
        typed().then((wrapper) =>
            colleagueSaves({ description: 'THEIRS' })
                .then(() => reload(wrapper))
                .then(() => {
                    expect(description(wrapper)).toBe('THEIRS');
                    expect(saveLocked(wrapper)).toBe(false);
                })
        ));

    it('locks Save on a colleague’s change to a field nobody here touched', () =>
        typed().then((wrapper) =>
            colleagueSaves({ url: 'https://hooks.example.com/theirs' }).then(() => {
                expect(description(wrapper)).toBe('MINE');
                expect(saveLocked(wrapper)).toBe(true);
            })
        ));

    /** The server takes the write, then answers `status` (`0`: no answer at all). */
    const storesThenFails = (status: number) =>
        vi.mocked(updateWebhookSubscription).mockImplementation((_id, body) => {
            remote = { ...remote, ...(body as Partial<WebhookSubscription>) };
            // What the http layer does after a write nobody answered for.
            // eslint-disable-next-line @typescript-eslint/no-floating-promises -- resolves even when a refetch fails
            void queryClient.invalidateQueries();
            // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
            return Promise.reject(aProblem(status, []));
        });

    /** Presses Save and waits for all of it. */
    const press = (wrapper: Page) => wrapper.get('form').trigger('submit').then(settle);

    it.each([0, 412, 502, 504])(
        'tells a save as saved when it was stored and answered %i',
        (status) =>
            typed().then((wrapper) => {
                storesThenFails(status);
                return press(wrapper).then(() => {
                    expect(useNotificationsStore().history.map(({ message }) => message)).toContain(
                        i18n.global.t('webhook-edit-page.success-update')
                    );
                    expect(wrapper.find('[data-test=webhook-edit-form-error]').exists()).toBe(
                        false
                    );
                    expect(wrapper.find('[data-test=webhook-reload-latest]').exists()).toBe(false);
                });
            })
    );

    it('locks Save when a colleague saves the value the server refused from here', () =>
        typed().then((wrapper) => {
            // The server answered, and stored nothing.
            vi.mocked(updateWebhookSubscription).mockRejectedValue(aProblem(500, []));
            return press(wrapper)
                .then(() =>
                    wrapper.get('[data-test=webhook-description] input').setValue('MINE, more')
                )
                .then(() => colleagueSaves({ description: 'MINE' }))
                .then(() => {
                    expect(description(wrapper)).toBe('MINE, more');
                    expect(saveLocked(wrapper)).toBe(true);
                });
        }));

    it('drops "Reload latest" once the second press is stored', () =>
        typed().then((wrapper) =>
            press(wrapper).then(() => {
                expect(wrapper.find('[data-test=webhook-reload-latest]').exists()).toBe(true);
                vi.mocked(updateWebhookSubscription).mockImplementation(() => {
                    remote = { ...remote, description: 'MINE' };
                    return Promise.resolve(remote);
                });
                return press(wrapper).then(() => {
                    expect(wrapper.find('[data-test=webhook-reload-latest]').exists()).toBe(false);
                });
            })
        ));

    it('leaves Save open on a change outside the form', () =>
        typed().then((wrapper) =>
            colleagueSaves({ enabled: false }).then(() => {
                expect(description(wrapper)).toBe('MINE');
                expect(saveLocked(wrapper)).toBe(false);
            })
        ));
});

describe('WebhookEdit, a subscription that could not be loaded', () => {
    it('shows no form while retries fail, and the filled form once one works', () => {
        queryClient.clear();
        vi.mocked(getWebhookSubscription).mockRejectedValue(new Error('down'));
        vi.spyOn(useWebhooksStore(), 'fetchEventCatalog').mockResolvedValue(undefined);
        const wrapper = mount(WebhookEdit, {
            props: { id: SUBSCRIPTION.id },
            global: { plugins: [router, vuetify, i18n], stubs: { VSelect: V_SELECT_STUB } }
        });
        const failed = () => wrapper.find('[data-test=item-load-failed]').exists();
        const retry = () =>
            wrapper.get('[data-test=item-retry]').trigger('click').then(flushPromises);

        return flushPromises()
            .then(retry)
            .then(() => {
                expect(failed()).toBe(true);
                expect(wrapper.find('form').exists()).toBe(false);
                vi.mocked(getWebhookSubscription).mockResolvedValue(SUBSCRIPTION);
                return retry();
            })
            .then(() => {
                expect(failed()).toBe(false);
                expect(
                    wrapper.get<HTMLInputElement>('[data-test=webhook-description] input').element
                        .value
                ).toBe(SUBSCRIPTION.description);
            });
    });
});

describe('WebhookEdit, a save refused after the page was left', () => {
    it('tells a field refusal, which has no field left to sit under', () => {
        signInForTest();
        useSessionStore().viewer = {
            id: 'operator1',
            email: 'operator@example.com',
            role: 'admin'
        };
        const { wrapper, update } = mountPage();
        const write = Promise.withResolvers<never>();
        update.mockReturnValue(write.promise);

        return wrapper
            .get('[data-test=webhook-description] input')
            .setValue('New feed')
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                wrapper.unmount();
                write.reject(
                    aProblem(422, [
                        { code: 'VALIDATION_ERROR', message: 'Not allowed', field: 'url' }
                    ])
                );
                return flushPromises();
            })
            .then(() => {
                expect(useNotificationsStore().history).toHaveLength(1);
            });
    });
});

/**
 * The real multi-select, which the stub cannot stand in for: picking "All events" drops the names
 * and picking a name drops it, and a `*` stored beside a name is shown alone.
 */
describe('WebhookEdit, the events field', () => {
    /** The page on a record stored with `eventTypes`, over the catalogue's `items`. */
    const mountStored = (
        eventTypes: WebhookSubscription['eventTypes'],
        items: WebhookEventCatalogEntry[] = [
            { name: 'note.published', actions: { subscribe: true } }
        ]
    ) => {
        queryClient.clear();
        vi.mocked(listWebhookEvents).mockResolvedValue(
            asStub<Awaited<ReturnType<typeof listWebhookEvents>>>(
                contractResponse(schemas.ListWebhookEventsResponse, { items })
            )
        );
        const stored: WebhookSubscription = { ...SUBSCRIPTION, eventTypes };
        const store = useWebhooksStore();
        store.addSubscriptionRecord({ ...stored });
        vi.spyOn(store, 'watchSubscription').mockReturnValue(
            asStub<ReturnType<typeof store.watchSubscription>>({
                data: computed(() => store.getSubscription(stored.id)),
                error: ref(),
                refetch: vi.fn()
            })
        );
        const update = vi.spyOn(store, 'updateSubscription').mockResolvedValue(stored);
        const wrapper = mount(WebhookEdit, {
            props: { id: stored.id },
            attachTo: document.body,
            global: { plugins: [router, vuetify, i18n] }
        });
        return flushPromises().then(() => ({ wrapper, update }));
    };

    /** The mounted page and its spied write. */
    type Page = Awaited<ReturnType<typeof mountStored>>;

    /** Opens the field's menu and presses the option that reads `label`. */
    const pick = ({ wrapper }: Page, label: string) =>
        wrapper
            .get('[data-test=webhook-event-types] .v-field')
            .trigger('mousedown')
            .then(flushPromises)
            .then(() => {
                [...document.body.querySelectorAll<HTMLElement>('.v-list-item')]
                    .find((option) => option.textContent.includes(label))
                    ?.click();
                return flushPromises();
            });

    /** Submits, and answers the body that was sent. */
    const sent = ({ wrapper, update }: Page) =>
        wrapper
            .get('form')
            .trigger('submit')
            .then(flushPromises)
            .then(() => {
                const body = contractRequest(
                    schemas.UpdateWebhookSubscriptionBody,
                    update.mock.lastCall?.[1]
                );
                wrapper.unmount();
                return body;
            });

    it('lets an event be picked over all events, and saves it alone', () =>
        mountStored(['*']).then((page) =>
            pick(page, 'note.published')
                .then(() => sent(page))
                .then((body) => {
                    expect(body).toEqual({ eventTypes: ['note.published'] });
                })
        ));

    it('goes back to all events, alone', () =>
        mountStored(['note.published']).then((page) =>
            pick(page, 'All events, even ones added later')
                .then(() => sent(page))
                .then((body) => {
                    expect(body).toEqual({ eventTypes: ['*'] });
                })
        ));

    it('shows all events alone when it is stored beside a name', () =>
        mountStored(['*', 'note.published']).then(({ wrapper }) => {
            const field = wrapper.get('[data-test=webhook-event-types]').text();

            expect(field).toContain('All events, even ones added later');
            expect(field).not.toContain('note.published');
            expect(field).not.toContain('*');
            wrapper.unmount();
        }));

    it('tells a screen reader which events cannot be picked', () =>
        mountStored(
            ['note.published'],
            [
                { name: 'note.published', actions: { subscribe: true } },
                { name: 'user.updated', actions: { subscribe: false } }
            ]
        ).then(({ wrapper }) =>
            wrapper
                .get('[data-test=webhook-event-types] .v-field')
                .trigger('mousedown')
                .then(flushPromises)
                .then(() => {
                    const options = [...document.body.querySelectorAll('[role=option]')];
                    const disabled = (name: string) =>
                        options
                            .find((option) => option.textContent.includes(name))
                            ?.getAttribute('aria-disabled');

                    expect(disabled('user.updated')).toBe('true');
                    expect(disabled('note.published')).toBe('false');
                    wrapper.unmount();
                })
        ));

    it('a description-only save sends no eventTypes', () =>
        mountStored(['*', 'note.published']).then((page) =>
            page.wrapper
                .get('[data-test=webhook-description] input')
                .setValue('Renamed')
                .then(() => sent(page))
                .then((body) => {
                    expect(body).toEqual({ description: 'Renamed' });
                })
        ));
});
