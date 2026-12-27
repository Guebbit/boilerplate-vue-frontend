/**
 * @module
 * `AdminOverviewTab.vue`, what a reader makes of its payloads:
 *  - the dependency tiles, the `queues` parked-jobs card, the Jobs and Outbox cards;
 *  - the database and in-flight rows of System, the Totals card the modules' `figures` fill;
 *  - the error-rate KPI, written in the reader's locale (`2,5%` in Italian).
 * Every other KPI and section on this tab is a pure function of props this suite leaves alone.
 */
import { describe, expect, it, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import AdminOverviewTab from '../components/AdminOverviewTab.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { formatDateTime } from '@/infrastructure/utils/formatters.ts';
import type { ObservabilityHealth, ObservabilityMetricsSummary } from '@types';

wireModulesIntoCore();

/** A minimal health payload, everything but `queues` fixed. */
const aHealth = (queues: ObservabilityHealth['queues']): ObservabilityHealth => ({
    status: 'ok',
    environment: 'test',
    service: 'api',
    runtimeVersion: 'v24',
    uptimeSeconds: 10,
    dependencies: {
        database: { status: 'ready' },
        cache: { status: 'disabled' },
        queue: { status: 'disabled' }
    },
    jobs: [],
    queues,
    timestamp: '2026-09-19T00:00:00.000Z'
});

/** Mounts the overview tab with the given health snapshot. */
const mountTab = (health?: ObservabilityHealth) =>
    mount(AdminOverviewTab, {
        props: { health, loading: false },
        global: { plugins: [vuetify, i18n] }
    });

/** Mounts health and metrics together: the database and in-flight rows sit in System, which health opens. */
const mountBoth = (metrics: ObservabilityMetricsSummary) =>
    mount(AdminOverviewTab, {
        props: { health: aHealth([]), metrics, loading: false },
        global: { plugins: [vuetify, i18n] }
    });

beforeEach(() => loadLocale('en'));

describe('AdminOverviewTab — parked jobs', () => {
    it('shows no section at all when queues is empty', () => {
        const wrapper = mountTab(aHealth([]));
        expect(wrapper.findAll('[data-test=parked-queue-row]')).toHaveLength(0);
    });

    it('shows no section at all when queues is absent (no health yet)', () => {
        const wrapper = mountTab(undefined);
        expect(wrapper.findAll('[data-test=parked-queue-row]')).toHaveLength(0);
    });

    it('names every queue ObservabilityHealthQueue lists, with its own parked count', () => {
        const wrapper = mountTab(
            aHealth([
                { name: 'worker.email.send', parked: 0 },
                { name: 'worker.image.digest', parked: 3 }
            ])
        );

        const rows = wrapper.findAll('[data-test=parked-queue-row]');
        expect(rows).toHaveLength(2);
        expect(rows[0]?.text()).toContain('worker.email.send');
        expect(rows[0]?.text()).toContain('0');
        expect(rows[1]?.text()).toContain('worker.image.digest');
        expect(rows[1]?.text()).toContain('3');
    });
});

/** Metrics whose only interesting figure is a 2.5 % error rate. */
const aMetrics = (): ObservabilityMetricsSummary => ({
    http: {
        totalRequests: 200,
        totalErrors: 5,
        errorRate: 0.025,
        inFlight: 0,
        latencyMs: { p50: 5, p95: 20 }
    },
    auth: {},
    database: {},
    process: {},
    timestamp: '2026-01-01T00:00:00.000Z'
});

describe('AdminOverviewTab — error rate', () => {
    it.each([
        ['en', '2.5%'],
        ['it', '2,5%']
    ])('writes the rate the way %s readers do', (locale, expected) => {
        return loadLocale(locale).then(() => {
            const wrapper = mount(AdminOverviewTab, {
                props: { metrics: aMetrics(), loading: false },
                global: { plugins: [vuetify, i18n] }
            });

            expect(wrapper.text()).toContain(expected);
        });
    });
});

/** The same metrics with the totals other modules add. */
const withFigures = (figures?: ObservabilityMetricsSummary['figures']) => ({
    ...aMetrics(),
    figures
});

/** Mounts the tab on those metrics. */
const mountMetrics = (metrics: ObservabilityMetricsSummary) =>
    mount(AdminOverviewTab, {
        props: { metrics, loading: false },
        global: { plugins: [vuetify, i18n] }
    });

describe('AdminOverviewTab — totals other modules add', () => {
    beforeEach(() => {
        // The label a module that adds a total ships under `figure`, so this spec names no module.
        i18n.global.mergeLocaleMessage('en', { figure: { sample: { read: 'Sample total' } } });
    });

    it.each([
        ['absent', undefined],
        ['empty', []]
    ])('shows no heading and no row when the figures are %s', (_name, figures) => {
        const wrapper = mountMetrics(withFigures(figures));

        expect(wrapper.findAll('[data-test=figure-row]')).toHaveLength(0);
        expect(wrapper.text()).not.toContain('Totals');
    });

    it('shows a zero as 0, labelled by the owning module', () => {
        const wrapper = mountMetrics(withFigures([{ key: 'sample.read', value: 0 }]));

        const rows = wrapper.findAll('[data-test=figure-row]');
        expect(rows).toHaveLength(1);
        expect(rows[0]?.text()).toBe('Sample total0');
        expect(wrapper.text()).toContain('Totals');
    });

    it('says "Unavailable", in the warning colour, for a total that could not be read', () => {
        const wrapper = mountMetrics(withFigures([{ key: 'sample.read' }]));

        const row = wrapper.get('[data-test=figure-row]');
        expect(row.text()).toContain('Unavailable');
        expect(row.find('.text-warning').exists()).toBe(true);
    });

    it('shows a key nobody labelled as it is', () => {
        const wrapper = mountMetrics(withFigures([{ key: 'stranger.count', value: 9 }]));

        expect(wrapper.get('[data-test=figure-row]').text()).toBe('stranger.count9');
    });
});

/** The overview's health with the given jobs and outbox on it. */
const healthWith = (
    jobs: ObservabilityHealth['jobs'],
    outbox?: ObservabilityHealth['outbox']
): ObservabilityHealth => ({ ...aHealth([]), jobs, outbox });

describe('AdminOverviewTab — scheduled jobs', () => {
    it('says nothing was recorded, instead of leaving the card blank, when there are no jobs', () => {
        const wrapper = mountTab(healthWith([]));

        expect(wrapper.findAll('[data-test=job-row]')).toHaveLength(0);
        expect(wrapper.get('[data-test=jobs-empty]').text()).toBe('No scheduled run recorded yet');
    });

    it('names each job with its last success, or says it never succeeded', () => {
        const wrapper = mountTab(
            healthWith([
                { name: 'sweep:webhook-retries', lastSuccessAt: '2026-01-01T10:00:00.000Z' },
                { name: 'cleanup:sessions' }
            ])
        );

        const rows = wrapper.findAll('[data-test=job-row]');
        expect(rows).toHaveLength(2);
        expect(rows[0]?.text()).toContain('sweep:webhook-retries');
        expect(rows[0]?.text()).toContain(formatDateTime('2026-01-01T10:00:00.000Z'));
        expect(rows[0]?.text()).not.toContain('Never succeeded');
        expect(rows[1]?.text()).toContain('cleanup:sessions');
        expect(rows[1]?.text()).toContain('Never succeeded');
        expect(wrapper.find('[data-test=jobs-empty]').exists()).toBe(false);
    });

    it('shows the last error under a job that failed, in the warning colour', () => {
        const wrapper = mountTab(
            healthWith([
                {
                    name: 'cleanup:sessions',
                    lastSuccessAt: '2026-01-01T10:00:00.000Z',
                    lastError: 'connection reset'
                },
                { name: 'sweep:webhook-retries', lastSuccessAt: '2026-01-01T10:00:00.000Z' }
            ])
        );

        const [failed, fine] = wrapper.findAll('[data-test=job-row]');
        expect(failed?.get('.text-warning').text()).toBe('connection reset');
        expect(fine?.find('.text-warning').exists()).toBe(false);
    });
});

describe('AdminOverviewTab — outbox', () => {
    it('shows both counts, and warns only about the given-up ones', () => {
        const wrapper = mountTab(healthWith([], { pending: 4, dead: 2 }));

        expect(wrapper.text()).toContain('Events to deliver');
        expect(wrapper.get('[data-test=outbox-pending] dd').text()).toBe('4');
        expect(wrapper.get('[data-test=outbox-dead] dd').text()).toBe('2');
        expect(wrapper.get('[data-test=outbox-dead] dd').find('.text-warning').exists()).toBe(true);
        expect(wrapper.get('[data-test=outbox-pending] dd').find('.text-warning').exists()).toBe(
            false
        );
    });

    it('does not warn about an empty outbox', () => {
        const wrapper = mountTab(healthWith([], { pending: 0, dead: 0 }));

        expect(wrapper.get('[data-test=outbox-dead] dd').text()).toBe('0');
        expect(wrapper.find('[data-test=outbox-dead] .text-warning').exists()).toBe(false);
    });

    it('shows no card when the server sends no outbox (an older server)', () => {
        const wrapper = mountTab(healthWith([]));

        expect(wrapper.find('[data-test=outbox-pending]').exists()).toBe(false);
        expect(wrapper.text()).not.toContain('Events to deliver');
    });
});

describe('AdminOverviewTab — database and requests in flight', () => {
    it('shows the three counters, with database errors in the warning colour when above zero', () => {
        const wrapper = mountBoth({
            ...aMetrics(),
            http: { ...aMetrics().http, inFlight: 3 },
            database: { queriesTotal: 120, errorsTotal: 2 }
        });

        expect(wrapper.get('[data-test=database-queries] dd').text()).toBe('120');
        expect(wrapper.get('[data-test=database-errors] dd').text()).toBe('2');
        expect(wrapper.get('[data-test=database-errors] dd').find('.text-warning').exists()).toBe(
            true
        );
        expect(wrapper.get('[data-test=requests-in-flight] dd').text()).toBe('3');
    });

    it('shows a zero as 0 and leaves out a counter the server did not send', () => {
        const wrapper = mountBoth({ ...aMetrics(), database: { queriesTotal: 0 } });

        expect(wrapper.get('[data-test=database-queries] dd').text()).toBe('0');
        expect(wrapper.find('[data-test=database-errors]').exists()).toBe(false);
        expect(wrapper.find('[data-test=database-errors] .text-warning').exists()).toBe(false);
    });
});

/** The health snapshot with the database in one state. */
const healthWithDatabase = (
    status: ObservabilityHealth['dependencies']['database']['status']
): ObservabilityHealth => ({
    ...aHealth([]),
    dependencies: { ...aHealth([]).dependencies, database: { status } }
});

describe('AdminOverviewTab — dependency tiles', () => {
    it.each([
        ['unavailable', healthWithDatabase('unavailable'), 'unavailable', 'bg-error', 'error'],
        ['connecting', healthWithDatabase('connecting'), 'connecting', 'bg-warning', 'warning'],
        ['disabled', healthWithDatabase('disabled'), 'disabled', 'bg-success', 'ok'],
        ['not read yet', undefined, '—', 'bg-secondary', 'unknown']
    ])('paints a database that is %s', (_name, health, word, dot, spoken) => {
        const card = mountTab(health)
            .findAll('.v-card')
            .find((found) => found.text().startsWith('Database'));

        expect(card?.get('.text-2xl\\/tight').text()).toBe(word);
        expect(card?.get('.rounded-full').classes()).toContain(dot);
        expect(card?.get('.sr-only').text()).toBe(`Status: ${spoken}`);
    });
});

/** A failed refresh keeps the last answer on screen; the services' state is then not known. */
describe('AdminOverviewTab — a refresh that failed', () => {
    it.each(['database', 'cache', 'queue'])(
        'does not report the %s from the answer it still holds',
        (key) => {
            const wrapper = mount(AdminOverviewTab, {
                props: { health: aHealth([]), healthError: 'Network Error', loading: false },
                global: { plugins: [vuetify, i18n] }
            });

            const tile = wrapper
                .findAll('.v-card')
                .find((card) => card.find('p').text() === i18n.global.t(`admin-page.kpi-${key}`));
            expect(tile?.find('.sr-only').text()).toBe(
                i18n.global.t('admin-page.kpi-status-unknown')
            );
        }
    );
});
