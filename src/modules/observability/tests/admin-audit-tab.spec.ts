/**
 * @module
 * `AdminAuditTab.vue` — the self-fetching part `use-audit-trail.spec.ts` does not cover: that
 * mounting the component fires the initial load, that its `target` prop reaches the request, and
 * that the filter form's search re-fetches through the same `endpoint`.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { VSelect } from 'vuetify/components';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import { createPinia, setActivePinia } from 'pinia';
import { listObservabilityAuditEntries, listAuditEntries } from '@api';
import * as schemas from '@api/schemas';
import AdminAuditTab from '../components/AdminAuditTab.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { EMPTY_VALUE } from '@/infrastructure/utils/formatters.ts';
import { registerAuditFlags } from '@/kernel/audit-flags';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { emitOn } from '../../../../tests/support/unit/mounted-vm.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import {
    contractBody,
    contractResponse
} from '../../../../tests/support/unit/orval-fixture-schema.ts';

wireModulesIntoCore();

/** An empty audit page, the answer both audit endpoints give by default. */
const EMPTY_PAGE = { items: [], meta: { page: 1, pageSize: 50, totalItems: 0, totalPages: 0 } };

// Partial: the component also reads the contract's `ListAuditEntriesOutcome` object at runtime.
vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    listObservabilityAuditEntries: vi.fn(() =>
        Promise.resolve(contractResponse(schemas.ListObservabilityAuditEntriesResponse, EMPTY_PAGE))
    ),
    listAuditEntries: vi.fn(() =>
        Promise.resolve(contractResponse(schemas.ListAuditEntriesResponse, EMPTY_PAGE))
    )
}));

/** Memory-history router carrying the real module routes, so a target can link to its page. */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/** Mounts the audit tab for the platform or the tenant trail, optionally filtered to one target. */
const mountTab = (props: { endpoint: 'platform' | 'tenant'; target?: string }) => {
    // The copy buttons toast through the notifications store, which needs an active Pinia.
    const pinia = createPinia();
    setActivePinia(pinia);
    return mount(AdminAuditTab, { props, global: { plugins: [vuetify, i18n, pinia, router] } });
};

/** A flag no module owns: the tab must work for any declared flag, not for `ownOrder` alone. */
const SAMPLE_FLAG = 'sampleFlag';

beforeEach(() => {
    vi.clearAllMocks();
    registerAuditFlags([SAMPLE_FLAG]);
    // The tab writes its state into the current route's query, so a real route must be current.
    return router
        .push('/en/audit')
        .then(() => loadLocale('en'))
        .then(() => {
            // The label a module that raises the flag would ship under `audit-flag`.
            i18n.global.mergeLocaleMessage('en', {
                'audit-flag': { [SAMPLE_FLAG]: 'Sample flag' }
            });
        });
});

/**
 * Picks the sample flag in the flag select. Vuetify's select has no native control to drive, so
 * the test sets the model the form reads, on the one select labelled "Flag".
 */
const chooseFlag = (wrapper: ReturnType<typeof mountTab>) => {
    const select = wrapper
        .findAllComponents(VSelect)
        .find((candidate) => candidate.props('label') === 'Flag');
    if (!select) throw new Error('the flag select is not on screen');
    emitOn(select, 'update:modelValue', SAMPLE_FLAG);
    return flushPromises();
};

describe('endpoint selection', () => {
    it('reads GET /observability/audit for the platform endpoint, on mount', () => {
        mountTab({ endpoint: 'platform' });

        return flushPromises().then(() => {
            expect(listObservabilityAuditEntries).toHaveBeenCalledTimes(1);
            expect(listAuditEntries).not.toHaveBeenCalled();
        });
    });

    it('reads GET /audit for the tenant endpoint, on mount', () => {
        mountTab({ endpoint: 'tenant' });

        return flushPromises().then(() => {
            expect(listAuditEntries).toHaveBeenCalledTimes(1);
            expect(listObservabilityAuditEntries).not.toHaveBeenCalled();
        });
    });

    it('starts the tenant request on the target it was given', () => {
        mountTab({ endpoint: 'tenant', target: 'o1' });

        return flushPromises().then(() => {
            expect(listAuditEntries).toHaveBeenCalledWith(
                expect.objectContaining({ target: 'o1' })
            );
        });
    });

    it('ignores a target on the platform trail, whose contract has no such filter', () => {
        const wrapper = mountTab({ endpoint: 'platform', target: 'o1' });

        return flushPromises().then(() => {
            expect(listObservabilityAuditEntries).toHaveBeenCalledWith(
                expect.not.objectContaining({ target: 'o1' })
            );
            expect(wrapper.find('[data-test=filter-target]').exists()).toBe(false);
            expect(wrapper.find('[data-test=filter-flag]').exists()).toBe(false);
        });
    });
});

describe('the filter form', () => {
    it('re-fetches through the same endpoint when the search is submitted', () => {
        const wrapper = mountTab({ endpoint: 'tenant' });

        return flushPromises()
            .then(() => {
                vi.mocked(listAuditEntries).mockClear();
                return wrapper.get('input[type=text]').setValue('ada@example.com');
            })
            .then(() => wrapper.get('form').trigger('submit'))
            .then(() => flushPromises())
            .then(() => {
                expect(listAuditEntries).toHaveBeenCalledWith(
                    expect.objectContaining({ actor: 'ada@example.com', page: 1 })
                );
            });
    });
});

describe('the target and flag filters (tenant trail)', () => {
    it('lets the pre-filled target be edited, then searches on the new one', () => {
        const wrapper = mountTab({ endpoint: 'tenant', target: 'o1' });

        return flushPromises()
            .then(() => {
                expect(wrapper.get('[data-test=filter-target] input').element).toHaveProperty(
                    'value',
                    'o1'
                );
                vi.mocked(listAuditEntries).mockClear();
                return wrapper.get('[data-test=filter-target] input').setValue('u7');
            })
            .then(() => wrapper.get('form').trigger('submit'))
            .then(() => flushPromises())
            .then(() => {
                expect(listAuditEntries).toHaveBeenCalledWith(
                    expect.objectContaining({ target: 'u7', page: 1 })
                );
            });
    });

    it('sends the flag once one is chosen', () => {
        const wrapper = mountTab({ endpoint: 'tenant' });

        return flushPromises()
            .then(() => {
                vi.mocked(listAuditEntries).mockClear();
                return chooseFlag(wrapper);
            })
            .then(() => wrapper.get('form').trigger('submit'))
            .then(() => flushPromises())
            .then(() => {
                expect(listAuditEntries).toHaveBeenCalledWith(
                    expect.objectContaining({ flag: SAMPLE_FLAG })
                );
            });
    });

    it('clears both on reset', () => {
        const wrapper = mountTab({ endpoint: 'tenant', target: 'o1' });

        return flushPromises()
            .then(() => {
                vi.mocked(listAuditEntries).mockClear();
                return chooseFlag(wrapper);
            })
            .then(() => wrapper.get('[data-test=search-reset]').trigger('click'))
            .then(() => flushPromises())
            .then(() => {
                expect(listAuditEntries).toHaveBeenLastCalledWith(
                    expect.objectContaining({ target: undefined })
                );
                // `flag` is not in every build's contract, so it is checked by key, not by name.
                expect(vi.mocked(listAuditEntries).mock.lastCall?.[0]).not.toHaveProperty('flag');
            });
    });

    it('offers the flag select only when a module declared a flag', () => {
        registerAuditFlags([]);
        const wrapper = mountTab({ endpoint: 'tenant' });

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=filter-flag]').exists()).toBe(false);
            expect(wrapper.find('[data-test=filter-target]').exists()).toBe(true);
        });
    });

    it('sends the flag a link names when a module declared it', () =>
        router
            .push(`/en/audit?audit-flag=${SAMPLE_FLAG}`)
            .then(() => {
                mountTab({ endpoint: 'tenant' });
                return flushPromises();
            })
            .then(() => {
                expect(listAuditEntries).toHaveBeenCalledWith(
                    expect.objectContaining({ flag: SAMPLE_FLAG })
                );
            }));

    it('sends no flag for a link naming one no module declared', () => {
        registerAuditFlags([]);

        return router
            .push(`/en/audit?audit-flag=${SAMPLE_FLAG}&audit-actor=ada`)
            .then(() => {
                mountTab({ endpoint: 'tenant' });
                return flushPromises();
            })
            .then(() => {
                expect(listAuditEntries).toHaveBeenCalledWith(
                    expect.objectContaining({ actor: 'ada' })
                );
                expect(vi.mocked(listAuditEntries).mock.lastCall?.[0]).not.toHaveProperty('flag');
            });
    });
});

/** One row on `targetType`/`targetId`, made by an API key when one is named, with the fields the table needs. */
const rowOn = (targetType?: string, targetId?: string, actorCredentialId?: string) => ({
    actorUserId: 'u1',
    actorRole: 'admin',
    actorScope: 'tenant',
    action: 'admin.order.shipped',
    outcome: 'success',
    timestamp: '2026-10-18T08:00:00.000Z',
    level: 'info',
    targetType,
    targetId,
    actorCredentialId
});

/** Mounts the tenant trail answering `items`. */
const mountWith = (items: ReturnType<typeof rowOn>[]) => {
    vi.mocked(listAuditEntries).mockResolvedValueOnce(
        contractBody<Awaited<ReturnType<typeof listAuditEntries>>>(
            schemas.ListAuditEntriesResponse,
            {
                items,
                meta: { page: 1, pageSize: 50, totalItems: items.length, totalPages: 1 }
            }
        )
    );
    return mountTab({ endpoint: 'tenant' });
};

describe('the target column', () => {
    it('shows the type and a short id, linked to the page of a record that has one', () => {
        const wrapper = mountWith([rowOn('user', '6adc83737c230dfde46df72f')]);

        return flushPromises().then(() => {
            const cell = wrapper.get('[data-test=audit-target]');
            expect(cell.text()).toBe('user e46df72f');
            expect(cell.element.tagName).toBe('A');
            expect(cell.attributes('href')).toBe('/en/users/6adc83737c230dfde46df72f');
        });
    });

    it('shows plain text for a target type with no page, and a dash for no target', () => {
        const wrapper = mountWith([rowOn('api_key', 'k1234567890'), rowOn()]);

        return flushPromises().then(() => {
            const cells = wrapper.findAll('[data-test=audit-target]');
            expect(cells).toHaveLength(1);
            expect(cells[0]?.element.tagName).toBe('SPAN');
            expect(cells[0]?.text()).toBe('api_key k1234567');
        });
    });
});

describe('the correlation ids', () => {
    /** An audit row carrying ids longer than the 8 characters the cell shows. */
    const ROW = {
        actorUserId: 'u1',
        actorRole: 'admin',
        actorScope: 'tenant',
        action: 'orders.update',
        outcome: 'success',
        timestamp: '2026-10-18T08:00:00.000Z',
        level: 'info',
        requestId: '0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d',
        traceId: '0123456789abcdef0123456789abcdef'
    };

    it('gives each id a copy button that names the full id, and puts no title on the cell', () => {
        vi.mocked(listAuditEntries).mockResolvedValueOnce(
            contractBody<Awaited<ReturnType<typeof listAuditEntries>>>(
                schemas.ListAuditEntriesResponse,
                {
                    items: [ROW],
                    meta: { page: 1, pageSize: 50, totalItems: 1, totalPages: 1 }
                }
            )
        );
        const wrapper = mountTab({ endpoint: 'tenant' });

        return flushPromises().then(() => {
            expect(wrapper.get('[data-test=audit-copy-requestId]').attributes('aria-label')).toBe(
                'Copy request ID 0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d'
            );
            expect(wrapper.get('[data-test=audit-copy-traceId]').attributes('aria-label')).toBe(
                'Copy trace ID 0123456789abcdef0123456789abcdef'
            );
            expect(wrapper.find('[title]').exists()).toBe(false);
        });
    });
});

/**
 * An audit row of a refund, with or without the flag a staff member handling their own order
 * earns.
 */
const refundRow = (metadata: Record<string, unknown>) => ({
    actorUserId: 'u1',
    actorRole: 'admin',
    actorScope: 'tenant',
    action: 'admin.payment.refunded',
    outcome: 'success',
    timestamp: '2026-10-18T08:00:00.000Z',
    level: 'info',
    metadata
});

describe('a flagged row', () => {
    it('badges a row whose metadata carries a flag, and no other', () => {
        vi.mocked(listAuditEntries).mockResolvedValueOnce(
            contractBody<Awaited<ReturnType<typeof listAuditEntries>>>(
                schemas.ListAuditEntriesResponse,
                {
                    items: [refundRow({ [SAMPLE_FLAG]: true }), refundRow({ amount: '5.00' })],
                    meta: { page: 1, pageSize: 50, totalItems: 2, totalPages: 1 }
                }
            )
        );
        const wrapper = mountTab({ endpoint: 'tenant' });

        return flushPromises().then(() => {
            expect(wrapper.findAll(`[data-test=audit-flag-${SAMPLE_FLAG}]`)).toHaveLength(1);
            expect(wrapper.get(`[data-test=audit-flag-${SAMPLE_FLAG}]`).text()).toBe('Sample flag');
        });
    });
});

describe('list state in the URL', () => {
    it('opens on the filters and page its link names', () => {
        return router
            .push('/en/audit?audit-actor=ada&audit-page=3&audit-pageSize=20')
            .then(() => {
                mountTab({ endpoint: 'platform' });
                return flushPromises();
            })
            .then(() => {
                expect(listObservabilityAuditEntries).toHaveBeenCalledWith(
                    expect.objectContaining({ actor: 'ada', page: 3, pageSize: 20 })
                );
            });
    });
});

describe('the `until` filter', () => {
    it.each(['platform', 'tenant'] as const)('shows the field on the %s trail', (endpoint) => {
        const wrapper = mountTab({ endpoint });

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=filter-until]').exists()).toBe(true);
        });
    });

    it('opens filtered on the instant a link names, and reset clears it', () =>
        router
            .push('/en/audit?audit-until=2026-09-24T10:00')
            .then(() => {
                const wrapper = mountTab({ endpoint: 'platform' });
                return flushPromises().then(() => {
                    expect(listObservabilityAuditEntries).toHaveBeenCalledWith(
                        expect.objectContaining({
                            until: new Date('2026-09-24T10:00').toISOString()
                        })
                    );
                    vi.mocked(listObservabilityAuditEntries).mockClear();
                    return wrapper.get('[data-test=search-reset]').trigger('click');
                });
            })
            .then(() => flushPromises())
            .then(() => {
                expect(listObservabilityAuditEntries).toHaveBeenLastCalledWith(
                    expect.objectContaining({ until: undefined })
                );
            }));
});

describe('the API key filter and column (tenant trail)', () => {
    it('sends the key typed in the filter, and no such field exists on the platform trail', () => {
        const tenantTab = mountTab({ endpoint: 'tenant' });

        return flushPromises()
            .then(() => {
                vi.mocked(listAuditEntries).mockClear();
                return tenantTab.get('[data-test=filter-credential] input').setValue('sk_a1b2c3d4');
            })
            .then(() => tenantTab.get('form').trigger('submit'))
            .then(() => flushPromises())
            .then(() => {
                expect(listAuditEntries).toHaveBeenCalledWith(
                    expect.objectContaining({ credential: 'sk_a1b2c3d4', page: 1 })
                );
                const platform = mountTab({ endpoint: 'platform' });
                return flushPromises().then(() => {
                    expect(platform.find('[data-test=filter-credential]').exists()).toBe(false);
                    expect(
                        vi.mocked(listObservabilityAuditEntries).mock.lastCall?.[0]
                    ).not.toHaveProperty('credential');
                });
            });
    });

    it('shows the key behind a row in its own column, and a dash for a row a person made', () => {
        const wrapper = mountWith([rowOn(undefined, undefined, 'sk_a1b2c3d4'), rowOn()]);

        return flushPromises().then(() => {
            const cells = wrapper.findAll('[data-test=audit-credential]');
            expect(cells).toHaveLength(1);
            expect(cells[0]?.text()).toBe('sk_a1b2c3d4');
            expect(wrapper.text()).toContain('Via key');
            // The person's row has no key: its cell in that column is the dash, not a blank.
            const columnIndex = wrapper
                .findAll('th')
                .findIndex((header) => header.text() === 'Via key');
            const bodyRows = wrapper.findAll('tbody tr');
            expect(bodyRows[0]?.findAll('td')[columnIndex]?.text()).toBe('sk_a1b2c3d4');
            expect(bodyRows[1]?.findAll('td')[columnIndex]?.text()).toBe(EMPTY_VALUE);
        });
    });

    it('has no such column on the platform trail', () => {
        const wrapper = mountTab({ endpoint: 'platform' });

        return flushPromises().then(() => {
            expect(wrapper.text()).not.toContain('Via key');
        });
    });

    it('cuts a pasted whole key to its public name before the URL and the request', () => {
        // A paste often starts with a space and ends with a newline.
        const wholeKey = ` sk_a1b2c3d4_${'x'.repeat(43)}\n`;
        const wrapper = mountTab({ endpoint: 'tenant' });

        return flushPromises()
            .then(() => {
                vi.mocked(listAuditEntries).mockClear();
                return wrapper.get('[data-test=filter-credential] input').setValue(wholeKey);
            })
            .then(() => wrapper.get('form').trigger('submit'))
            .then(() => flushPromises())
            .then(() =>
                // The write is a navigation, and one flush does not always see the end of it.
                vi.waitFor(() => {
                    expect(listAuditEntries).toHaveBeenCalledWith(
                        expect.objectContaining({ credential: 'sk_a1b2c3d4' })
                    );
                    expect(router.currentRoute.value.query['audit-credential']).toBe('sk_a1b2c3d4');
                    expect(router.currentRoute.value.fullPath).not.toContain('xxxx');
                    expect(
                        wrapper.get('[data-test=filter-credential] input').element
                    ).toHaveProperty('value', 'sk_a1b2c3d4');
                })
            );
    });

    it('cuts a pasted whole personal token to `pat_` and its 8, never its secret', () => {
        const wholeToken = `pat_a1b2c3d4_${'x'.repeat(43)}`;
        const wrapper = mountTab({ endpoint: 'tenant' });

        return flushPromises()
            .then(() => {
                vi.mocked(listAuditEntries).mockClear();
                return wrapper.get('[data-test=filter-credential] input').setValue(wholeToken);
            })
            .then(() => wrapper.get('form').trigger('submit'))
            .then(() => flushPromises())
            .then(() =>
                // The write is a navigation, and one flush does not always see the end of it.
                vi.waitFor(() => {
                    expect(listAuditEntries).toHaveBeenCalledWith(
                        expect.objectContaining({ credential: 'pat_a1b2c3d4' })
                    );
                    expect(router.currentRoute.value.query['audit-credential']).toBe(
                        'pat_a1b2c3d4'
                    );
                    expect(router.currentRoute.value.fullPath).not.toContain('xxxx');
                })
            );
    });

    it('keeps only the name of a whole key a link carried', () =>
        router
            .push(`/en/audit?audit-credential=sk_a1b2c3d4_${'x'.repeat(43)}`)
            .then(() => {
                mountTab({ endpoint: 'tenant' });
                return flushPromises();
            })
            .then(() => {
                expect(listAuditEntries).toHaveBeenCalledWith(
                    expect.objectContaining({ credential: 'sk_a1b2c3d4' })
                );
            }));

    it('opens filtered on the key a link names, and reset clears it', () =>
        router
            .push('/en/audit?audit-credential=sk_a1b2c3d4')
            .then(() => {
                const wrapper = mountTab({ endpoint: 'tenant' });
                return flushPromises().then(() => {
                    expect(listAuditEntries).toHaveBeenCalledWith(
                        expect.objectContaining({ credential: 'sk_a1b2c3d4' })
                    );
                    vi.mocked(listAuditEntries).mockClear();
                    return wrapper.get('[data-test=search-reset]').trigger('click');
                });
            })
            .then(() => flushPromises())
            .then(() => {
                expect(listAuditEntries).toHaveBeenLastCalledWith(
                    expect.objectContaining({ credential: undefined })
                );
            }));
});
