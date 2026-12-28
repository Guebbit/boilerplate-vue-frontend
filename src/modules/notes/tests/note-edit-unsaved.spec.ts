/**
 * @module
 * The edit page against the real store and the real HTTP chain, with a fake server that answers a
 * few milliseconds late (answered at once, the toolkit drops the re-read and the loss goes
 * unseen): what a save, a refusal or a colleague's change does to words not saved yet.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { h, type AppConfig } from 'vue';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import { delay, http, HttpResponse } from 'msw';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { server } from '../../../../tests/support/unit/msw-server.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { useSessionStore } from '@/infrastructure/session.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { clearEtags } from '@/infrastructure/http/etag.ts';
import { useDialogStore } from '@/ui/dialog.ts';
import FormImageUpload from '@/ui/molecules/FormImageUpload.vue';
import { onResponseReject } from '@/infrastructure/http/interceptors.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';
import { installInterceptors } from '../../../../tests/support/unit/install-interceptors.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { aNote } from '../../../../tests/support/unit/fixtures-notes.ts';
import type { Note } from '@types';

wireModulesIntoCore();
await installInterceptors();

const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/** The sentence for a write nobody answered. */
const UNANSWERED =
    'We got no answer, so we do not know if this was done. Check before you repeat it.';

/** How long the fake server takes to read. */
const READ_MS = 5;

/** A draft the caller may edit and move. */
const DRAFT = aNote({
    id: 'ex-1',
    title: 'A title',
    body: 'A body',
    actions: { publish: true, archive: true, unarchive: false, update: true, delete: true }
});

/** What the fake server holds, and every write it was asked for. */
const remote = {
    note: DRAFT,
    version: 1,
    reads: 0,
    writes: [] as string[]
};

/** The tag of the version the server holds. */
const tag = () => `"${remote.version.toString()}"`;

/** The record with its tag, the answer of a read and of a good write. */
const answer = () => HttpResponse.json(remote.note, { headers: { ETag: tag() } });

/** A refusal in the API's own shape. */
const refusal = (status: number, message: string) =>
    HttpResponse.json(aProblem(status, [{ code: 'REFUSED', message }]), { status });

/** Someone else saves the note. */
const colleagueChanges = (changes: Partial<Note>) => {
    remote.note = { ...remote.note, ...changes };
    remote.version += 1;
};

/** What a save does on the server: it trims like the API's own. */
const take = (body: unknown) => {
    const { title, body: text } = body as { title?: string; body?: string };
    colleagueChanges({
        ...(title !== undefined && { title: title.trim() }),
        ...(text !== undefined && { body: text.trim() })
    });
};

/**
 * The server takes the next save, and what comes back is not its answer.
 *
 * @param instead - What the page gets: by default, nothing at all.
 */
const loseAnswer = (instead: () => Response = () => HttpResponse.error()) => {
    server.use(
        http.patch(
            '*/notes/ex-1',
            ({ request }) => {
                remote.writes.push('save');
                return request.json().then((body) => {
                    take(body);
                    return instead();
                });
            },
            { once: true }
        )
    );
};

/** Everything the app has told the person in a toast. */
const notices = () => useNotificationsStore().history.map(({ message }) => message);

/** The fake server: the list, reads, a versioned save that trims like the API's own, and the status doors. */
const handlers = [
    // As the API's own list: the whole note, and no version tag for a row.
    http.get('*/notes', () =>
        HttpResponse.json({
            items: [remote.note],
            meta: { page: 1, pageSize: 10, totalItems: 1, totalPages: 1 }
        })
    ),
    http.get('*/notes/ex-1', () => {
        remote.reads += 1;
        return delay(READ_MS).then(answer);
    }),
    http.patch('*/notes/ex-1', ({ request }) => {
        remote.writes.push('save');
        const sent = request.headers.get('if-match');
        if (sent !== null && sent !== tag()) return refusal(412, 'Precondition failed');
        return request.json().then((body) => {
            take(body);
            return answer();
        });
    }),
    http.post('*/notes/ex-1/publish', () => {
        remote.writes.push(`publish:${remote.note.title}`);
        colleagueChanges({
            status: 'published',
            actions: { ...DRAFT.actions, publish: false }
        });
        return answer();
    })
];

/**
 * Mounts the edit page of `ex-1` inside a router view, so its leave guard is the real one.
 *
 * @param errorHandler - What the app does with an error nothing caught; silent unless a case counts
 *  what the person is told.
 */
const mountPage = async (errorHandler: AppConfig['errorHandler'] = () => undefined) => {
    await router.push('/en/notes/ex-1/edit');
    await router.isReady();
    const wrapper = mount(
        { render: () => h(RouterView) },
        {
            attachTo: document.body,
            global: {
                config: { errorHandler },
                plugins: [router, vuetify, i18n],
                stubs: { LayoutDefault: { template: '<div><slot /></div>' } }
            }
        }
    );
    await vi.waitFor(() => expect(titleField(wrapper).element.value).not.toBe(''));
    return wrapper;
};

const titleField = (wrapper: VueWrapper) =>
    wrapper.get<HTMLInputElement>('[data-test=note-title] input');

const bodyField = (wrapper: VueWrapper) =>
    wrapper.get<HTMLTextAreaElement>('[data-test=note-body] textarea');

/**
 * Waits until nothing is in flight and the page has rendered what came back. Not a fixed sleep:
 * a busy machine takes longer than any.
 */
const settle = async (): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, READ_MS * 10));
    await flushPromises();
    if (queryClient.isFetching() + queryClient.isMutating() > 0) await settle();
};

/** Presses "Save changes" and waits for everything it starts. */
const save = async (wrapper: VueWrapper) => {
    await wrapper.get('form').trigger('submit');
    await settle();
};

const saveButton = (wrapper: VueWrapper) => wrapper.get('[data-test=note-submit]');

const publishButton = (wrapper: VueWrapper) => wrapper.get('[data-test=note-move-publish]');

const errorText = (wrapper: VueWrapper) =>
    wrapper.find('[data-test=note-edit-form-error]').exists()
        ? wrapper.get('[data-test=note-edit-form-error]').text()
        : '';

/** Makes the next reads of the note fail, one refusal each. */
const failReads = (times: number) =>
    server.use(
        ...Array.from({ length: times }, () =>
            http.get('*/notes/ex-1', () => refusal(500, 'Server error'), { once: true })
        )
    );

/** Mounts a route of the note, with a failed load on screen. */
const mountFailed = async (path: string) => {
    await router.push(path);
    const wrapper = mount(
        { render: () => h(RouterView) },
        {
            global: {
                plugins: [router, vuetify, i18n],
                stubs: { LayoutDefault: { template: '<div><slot /></div>' } }
            }
        }
    );
    await vi.waitFor(() =>
        expect(wrapper.find('[data-test=item-load-failed]').exists()).toBe(true)
    );
    return wrapper;
};

/** Leaves the page, answering "stay", and says whether the question was asked. */
const asksBeforeLeaving = async () => {
    const confirm = vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(false);
    await router.push('/en/notes');
    return confirm.mock.calls.length > 0;
};

beforeEach(async () => {
    setActivePinia(createPinia());
    queryClient.clear();
    clearEtags();
    document.body.replaceChildren();
    remote.note = DRAFT;
    remote.version = 1;
    remote.reads = 0;
    remote.writes = [];
    server.use(...handlers);
    // As the real credential does with a non-401: on to the app's own error shape.
    signInForTest({ onUnauthorized: onResponseReject });
    useSessionStore().setViewer({ id: 'u-1', email: 'a@x.test' });
    await loadLocale('en');
});

describe('NoteEdit, words not saved yet', () => {
    it('keeps them when a save is refused because a colleague saved first', async () => {
        const wrapper = await mountPage();
        await titleField(wrapper).setValue('MINE');
        colleagueChanges({ title: 'THEIRS' });

        await save(wrapper);

        expect(remote.reads).toBeGreaterThan(1);
        expect(titleField(wrapper).element.value).toBe('MINE');
        expect(errorText(wrapper)).toContain('Someone else changed this');
        expect(saveButton(wrapper).attributes('disabled')).toBeDefined();
    });

    it('shows the colleague’s words on "Reload latest", and unlocks Save', async () => {
        const wrapper = await mountPage();
        await titleField(wrapper).setValue('MINE');
        colleagueChanges({ title: 'THEIRS' });
        await save(wrapper);

        await wrapper.get('[data-test=note-reload-latest]').trigger('click');
        await settle();

        expect(titleField(wrapper).element.value).toBe('THEIRS');
        expect(saveButton(wrapper).attributes('disabled')).toBeUndefined();
        expect(errorText(wrapper)).toBe('');
    });

    it('leaves Save open when a colleague moved only the status', async () => {
        const wrapper = await mountPage();
        await titleField(wrapper).setValue('MINE');
        colleagueChanges({ status: 'archived' });

        await save(wrapper);

        expect(titleField(wrapper).element.value).toBe('MINE');
        expect(saveButton(wrapper).attributes('disabled')).toBeUndefined();
        expect(errorText(wrapper)).toContain('This changed since you opened it');
        expect(errorText(wrapper)).not.toContain('Someone else');

        await save(wrapper);

        expect(remote.note.title).toBe('MINE');
    });

    it('keeps them locked when "Reload latest" fails and a later read works', async () => {
        const wrapper = await mountPage();
        await titleField(wrapper).setValue('MINE');
        colleagueChanges({ title: 'THEIRS' });
        await save(wrapper);
        failReads(1);

        await wrapper.get('[data-test=note-reload-latest]').trigger('click');
        await settle();
        // The read a window focus makes.
        await queryClient.invalidateQueries();
        await settle();

        expect(titleField(wrapper).element.value).toBe('MINE');
        expect(saveButton(wrapper).attributes('disabled')).toBeDefined();
        // The warning is back with its way out, not a locked Save with no reason given.
        expect(wrapper.find('[data-test=note-reload-latest]').exists()).toBe(true);
        await save(wrapper);
        expect(remote.note.title).toBe('THEIRS');
    });

    it('tells a failed "Reload latest" once', async () => {
        // As the app's last resort does: an error nothing caught becomes a notice too.
        const wrapper = await mountPage(() => {
            useNotificationsStore().addMessage('Something went wrong');
        });
        await titleField(wrapper).setValue('MINE');
        colleagueChanges({ title: 'THEIRS' });
        await save(wrapper);
        failReads(1);
        const before = useNotificationsStore().history.length;

        await wrapper.get('[data-test=note-reload-latest]').trigger('click');
        await settle();

        expect(useNotificationsStore().history.length - before).toBe(1);
    });

    it('takes a good save as the new start: a later change fills the form again', async () => {
        const wrapper = await mountPage();
        await titleField(wrapper).setValue('Renamed');

        await save(wrapper);

        expect(titleField(wrapper).element.value).toBe('Renamed');
        expect(await asksBeforeLeaving()).toBe(false);
    });

    it('shows the saved record after a save the server tidied', async () => {
        const wrapper = await mountPage();
        await titleField(wrapper).setValue('A title ');

        await save(wrapper);

        expect(titleField(wrapper).element.value).toBe('A title');
        expect(publishButton(wrapper).text()).toBe('Publish');
    });

    it('keeps what was typed while the save travelled, still unsaved', async () => {
        const answered = Promise.withResolvers<undefined>();
        server.use(
            http.patch('*/notes/ex-1', () => {
                remote.writes.push('save');
                return answered.promise.then(() => {
                    colleagueChanges({ title: 'Renamed' });
                    return answer();
                });
            })
        );
        const wrapper = await mountPage();
        await titleField(wrapper).setValue('Renamed');

        await wrapper.get('form').trigger('submit');
        await vi.waitFor(() => expect(remote.writes).toContain('save'));
        await titleField(wrapper).setValue('Renamed and more');
        answered.resolve(undefined);
        await settle();

        expect(titleField(wrapper).element.value).toBe('Renamed and more');
        expect(await asksBeforeLeaving()).toBe(true);
    });

    it('keeps them, locked, when a refused status change re-reads a colleague’s text', async () => {
        server.use(
            http.post('*/notes/ex-1/archive', () => {
                colleagueChanges({ title: 'THEIRS' });
                return refusal(409, 'Already moved');
            })
        );
        const wrapper = await mountPage();
        await titleField(wrapper).setValue('MINE');

        await wrapper.get('[data-test=note-move-archive]').trigger('click');
        await settle();

        expect(titleField(wrapper).element.value).toBe('MINE');
        expect(errorText(wrapper)).toContain('Someone else changed this');
        expect(saveButton(wrapper).attributes('disabled')).toBeDefined();
    });
});

describe('NoteEdit, Publish with words not saved yet', () => {
    it('reads "Save and publish", and saves before it publishes', async () => {
        const wrapper = await mountPage();
        expect(publishButton(wrapper).text()).toBe('Publish');

        await titleField(wrapper).setValue('Fixed typo');
        expect(publishButton(wrapper).text()).toBe('Save and publish');
        await publishButton(wrapper).trigger('click');
        await settle();

        expect(remote.writes).toEqual(['save', 'publish:Fixed typo']);
    });

    it('publishes nothing when the save is refused', async () => {
        server.use(
            http.patch('*/notes/ex-1', () => {
                remote.writes.push('save');
                return refusal(500, 'Server error');
            })
        );
        const wrapper = await mountPage();
        await titleField(wrapper).setValue('Fixed typo');

        await publishButton(wrapper).trigger('click');
        await settle();

        expect(remote.writes).toEqual(['save']);
        expect(errorText(wrapper)).toContain('Server error');
    });

    it('says the words are saved and the note still a draft when publishing is refused', async () => {
        server.use(http.post('*/notes/ex-1/publish', () => refusal(500, 'Server error')));
        const wrapper = await mountPage();
        await titleField(wrapper).setValue('Fixed typo');

        await publishButton(wrapper).trigger('click');
        await settle();

        expect(remote.note.title).toBe('Fixed typo');
        expect(wrapper.get('[data-test=note-edit-status-error]').text()).toBe(
            'Your words are saved, but the note is still a draft.'
        );
    });

    it('says it does not know, not "still a draft", when publishing got no answer', async () => {
        server.use(http.post('*/notes/ex-1/publish', () => HttpResponse.error()));
        const wrapper = await mountPage();
        await titleField(wrapper).setValue('Fixed typo');

        await publishButton(wrapper).trigger('click');
        await settle();

        expect(remote.note.title).toBe('Fixed typo');
        expect(wrapper.get('[data-test=note-edit-status-error]').text()).toBe(UNANSWERED);
    });

    it('makes "Archive" wait too while "Save and publish" saves', async () => {
        const held = Promise.withResolvers<undefined>();
        server.use(
            http.patch('*/notes/ex-1', () => {
                remote.writes.push('save');
                return held.promise.then(() => {
                    colleagueChanges({ title: 'Fixed typo' });
                    return answer();
                });
            })
        );
        const wrapper = await mountPage();
        await titleField(wrapper).setValue('Fixed typo');

        await publishButton(wrapper).trigger('click');
        await vi.waitFor(() => expect(remote.writes).toEqual(['save']));
        // A second press while the first one saves changes nothing.
        await publishButton(wrapper).trigger('click');
        await flushPromises();

        expect(wrapper.get('[data-test=note-move-archive]').attributes('disabled')).toBeDefined();

        held.resolve(undefined);
        await settle();

        expect(remote.writes).toEqual(['save', 'publish:Fixed typo']);
        expect(wrapper.get('[data-test=note-move-archive]').attributes('disabled')).toBeUndefined();
    });

    it('leaves "Archive" as it is: it puts no text online', async () => {
        server.use(
            http.post('*/notes/ex-1/archive', () => {
                remote.writes.push('archive');
                return answer();
            })
        );
        const wrapper = await mountPage();
        await titleField(wrapper).setValue('Fixed typo');

        expect(wrapper.get('[data-test=note-move-archive]').text()).toBe('Archive');
        await wrapper.get('[data-test=note-move-archive]').trigger('click');
        await settle();

        expect(remote.writes).toEqual(['archive']);
    });
});

/** Puts a picture in the picker the way a person would. */
const pick = async (wrapper: VueWrapper, file: File) => {
    await wrapper.getComponent(FormImageUpload).setValue(file);
    await flushPromises();
};

/** A PNG of the given size. */
const picture = (size = 8) => new File([new Uint8Array(size)], 'a.png', { type: 'image/png' });

describe('NoteEdit, the cover', () => {
    it('says the text was saved and the picture was not, and keeps the picked file', async () => {
        server.use(http.put('*/notes/ex-1/cover', () => refusal(413, 'Payload too large')));
        const wrapper = await mountPage();
        await titleField(wrapper).setValue('Renamed');
        const file = picture();
        await pick(wrapper, file);

        await save(wrapper);

        expect(errorText(wrapper)).toBe('The text was saved, the picture was not.');
        expect(wrapper.getComponent(FormImageUpload).props('modelValue')).toBe(file);
        expect(titleField(wrapper).element.value).toBe('Renamed');
        expect(saveButton(wrapper).attributes('disabled')).toBeUndefined();
    });

    it('says it does not know, not "the picture was not", when the cover got no answer', async () => {
        server.use(http.put('*/notes/ex-1/cover', () => HttpResponse.error()));
        const wrapper = await mountPage();
        await titleField(wrapper).setValue('Renamed');
        await pick(wrapper, picture());

        await save(wrapper);

        expect(errorText(wrapper)).toBe(UNANSWERED);
    });

    it('refuses a picture over the limit before anything is sent', async () => {
        const wrapper = await mountPage();
        await titleField(wrapper).setValue('Renamed');
        await pick(wrapper, picture(6 * 1024 * 1024));

        await save(wrapper);

        expect(remote.writes).toEqual([]);
        expect(wrapper.getComponent(FormImageUpload).text()).toContain('5 MB');
    });
});

describe('NoteEdit, a save with no answer', () => {
    it('says it may be done, reads again, and keeps the typed words', async () => {
        server.use(
            http.patch('*/notes/ex-1', () => {
                colleagueChanges({ title: 'THEIRS' });
                return HttpResponse.error();
            })
        );
        const wrapper = await mountPage();
        await bodyField(wrapper).setValue('My new body');
        const { reads } = remote;

        await save(wrapper);

        expect(remote.reads).toBeGreaterThan(reads);
        expect(bodyField(wrapper).element.value).toBe('My new body');
        expect(errorText(wrapper)).toContain('Someone else changed this');
    });

    it('takes a save that was stored as done: typing on and saving again works', async () => {
        const wrapper = await mountPage();
        loseAnswer();
        await bodyField(wrapper).setValue('My new body');

        await save(wrapper);

        expect(notices()).toContain('Note updated');
        expect(errorText(wrapper)).toBe('');
        await bodyField(wrapper).setValue('My new body, and more');
        expect(saveButton(wrapper).attributes('disabled')).toBeUndefined();
        await save(wrapper);
        expect(remote.note.body).toBe('My new body, and more');
    });

    it('keeps Save open when the re-read fails too', async () => {
        const wrapper = await mountPage();
        loseAnswer();
        server.use(http.get('*/notes/ex-1', () => refusal(500, 'Server error')));
        await bodyField(wrapper).setValue('My new body');
        await save(wrapper);
        await bodyField(wrapper).setValue('My new body, and more');
        server.use(...handlers);

        // Refused: the tag the page holds is older than what its own save stored.
        await save(wrapper);

        expect(bodyField(wrapper).element.value).toBe('My new body, and more');
        expect(errorText(wrapper)).toContain('This changed since you opened it');
        expect(saveButton(wrapper).attributes('disabled')).toBeUndefined();
        await save(wrapper);
        expect(remote.note.body).toBe('My new body, and more');
    });

    it('says "Note updated" for a save sent twice: stored, then answered 412', async () => {
        const wrapper = await mountPage();
        loseAnswer(() => refusal(412, 'Precondition failed'));
        await bodyField(wrapper).setValue('My new body');

        await save(wrapper);

        expect(notices()).toContain('Note updated');
        expect(errorText(wrapper)).toBe('');
        expect(await asksBeforeLeaving()).toBe(false);
    });

    it.each([502, 504])(
        'takes a save a gateway answered %s for as maybe stored',
        async (status) => {
            const wrapper = await mountPage();
            loseAnswer(() => new HttpResponse(null, { status }));
            await bodyField(wrapper).setValue('My new body');

            await save(wrapper);

            expect(notices()).toContain('Note updated');
            expect(errorText(wrapper)).toBe('');
        }
    );

    it('takes a colleague’s later save of a refused value as a colleague’s', async () => {
        const wrapper = await mountPage();
        server.use(http.patch('*/notes/ex-1', () => refusal(500, 'Server error'), { once: true }));
        await titleField(wrapper).setValue('B');
        await save(wrapper);
        await titleField(wrapper).setValue('C');
        colleagueChanges({ title: 'B' });

        await queryClient.invalidateQueries();
        await settle();

        expect(errorText(wrapper)).toContain('Someone else changed this');
        expect(saveButton(wrapper).attributes('disabled')).toBeDefined();
    });

    it('says the note is still a draft when "Save and publish" lost the save’s answer', async () => {
        const wrapper = await mountPage();
        loseAnswer();
        await titleField(wrapper).setValue('Fixed typo');

        await publishButton(wrapper).trigger('click');
        await settle();

        expect(remote.writes).toEqual(['save']);
        expect(errorText(wrapper)).toBe('Your words are saved, but the note is still a draft.');
        expect(notices()).not.toContain('Note updated');
    });
});

describe('NoteEdit, a note that never loaded', () => {
    it('shows no form to fill and save, and fills it after "Try again"', async () => {
        server.use(http.get('*/notes/ex-1', () => refusal(500, 'Server error'), { once: true }));
        await router.push('/en/notes/ex-1/edit');
        const wrapper = mount(
            { render: () => h(RouterView) },
            {
                global: {
                    plugins: [router, vuetify, i18n],
                    stubs: { LayoutDefault: { template: '<div><slot /></div>' } }
                }
            }
        );
        await vi.waitFor(() =>
            expect(wrapper.find('[data-test=item-load-failed]').exists()).toBe(true)
        );
        expect(wrapper.find('form').exists()).toBe(false);

        await wrapper.get('[data-test=item-retry]').trigger('click');
        await settle();

        expect(titleField(wrapper).element.value).toBe('A title');
    });

    it('keeps the form of a note it has when a later read fails', async () => {
        const wrapper = await mountPage();
        server.use(http.get('*/notes/ex-1', () => refusal(500, 'Server error')));

        await queryClient.invalidateQueries();
        await settle();

        expect(wrapper.find('[data-test=item-load-failed]').exists()).toBe(false);
        expect(titleField(wrapper).element.value).toBe('A title');
    });
});

describe('a note page whose "Try again" failed too', () => {
    it.each([
        ['edit', '/en/notes/ex-1/edit'],
        ['detail', '/en/notes/ex-1']
    ])('reports it once (%s)', async (_name, path) => {
        failReads(2);
        const wrapper = await mountFailed(path);
        const before = useNotificationsStore().history.length;

        await wrapper.get('[data-test=item-retry]').trigger('click');
        await settle();

        expect(useNotificationsStore().history.length - before).toBe(1);
    });

    it('fills the edit form from a later read, not an empty one that can be saved', async () => {
        failReads(2);
        const wrapper = await mountFailed('/en/notes/ex-1/edit');
        await wrapper.get('[data-test=item-retry]').trigger('click');
        await settle();

        await queryClient.invalidateQueries();
        await settle();

        expect(titleField(wrapper).element.value).toBe('A title');
    });

    it('shows the note on the detail page from a later read', async () => {
        failReads(2);
        const wrapper = await mountFailed('/en/notes/ex-1');
        await wrapper.get('[data-test=item-retry]').trigger('click');
        await settle();

        await queryClient.invalidateQueries();
        await settle();

        expect(wrapper.text()).toContain('A body');
    });
});

/** Mounts the app at a page other than the edit one, so the list is what leads there. */
const mountAt = async (path: string) => {
    await router.push(path);
    await router.isReady();
    return mount(
        { render: () => h(RouterView) },
        {
            attachTo: document.body,
            global: {
                plugins: [router, vuetify, i18n],
                stubs: { LayoutDefault: { template: '<div><slot /></div>' } }
            }
        }
    );
};

/** Goes from the list to the note's edit page, and waits until its form is filled and idle. */
const openEdit = async (wrapper: VueWrapper) => {
    await router.push('/en/notes/ex-1/edit');
    await vi.waitFor(() => expect(titleField(wrapper).element.value).not.toBe(''));
    await settle();
};

describe('NoteEdit, opened from the list', () => {
    it('refuses a save over a colleague’s words when the note was never opened', async () => {
        const wrapper = await mountAt('/en/notes');
        await vi.waitFor(() => expect(wrapper.find('[data-test=row-edit]').exists()).toBe(true));
        await openEdit(wrapper);
        colleagueChanges({ body: 'THEIRS' });

        await bodyField(wrapper).setValue('MINE');
        await save(wrapper);

        expect(remote.note.body).toBe('THEIRS');
        expect(errorText(wrapper)).toContain('Someone else changed this');
    });

    it('saves at the first press when a colleague changed the note since it was opened', async () => {
        const wrapper = await mountAt('/en/notes/ex-1');
        await settle();
        colleagueChanges({ title: 'THEIRS' });
        await router.push('/en/notes');
        await vi.waitFor(() => expect(wrapper.text()).toContain('THEIRS'));
        await openEdit(wrapper);

        await bodyField(wrapper).setValue('My new body');
        await save(wrapper);

        expect(remote.note.body).toBe('My new body');
        expect(remote.writes).toEqual(['save']);
        expect(errorText(wrapper)).toBe('');
    });
});
