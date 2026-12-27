/**
 * `DataTable.vue` — the accessible surface the views rely on without restating it.
 *
 * Every list page hands this component its rows and trusts it for three things no page checks
 * itself: that the table has a NAME (a page with two tables announces two nameless ones
 * otherwise), that a header is not a focusable sort control unless the caller actually bound one
 * — sorting a header that only reorders the one PAGE this table holds, not the catalogue behind
 * it, is wrong — and that a selectable row is reachable by keyboard — `@click:row` is mouse-only,
 * and the products/orders/users pages select through it.
 */
import { afterEach, beforeAll, describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextRenderTick } from '../../support/unit/mounted-vm';
import DataTable from '@/ui/organisms/DataTable.vue';
import type { CoreDataTableHeader } from '@/ui/organisms/data-table-headers.ts';
import vuetify from '@/ui/vuetify';
import { i18n, loadLocale } from '@/i18n';

/** One table row. */
interface Row {
    id: string;
    name: string;
}

/** The table's headers: one data column and one synthetic actions column. */
const headers: CoreDataTableHeader<Row>[] = [
    { title: 'Name', key: 'name' },
    { title: 'Actions', key: 'actions', synthetic: true }
];

/** The table's rows. */
const items: Row[] = [
    { id: 'a', name: 'Alpha' },
    { id: 'b', name: 'Beta' }
];

/** The listener `v-model` passes — the evidence the table reads selectability from. */
// eslint-disable-next-line @typescript-eslint/naming-convention -- Vue's own listener name
const selectable = { 'onUpdate:modelValue': () => {} };

/** The listener `v-model:sort-by` passes — the evidence the table reads sortability from. */
// eslint-disable-next-line @typescript-eslint/naming-convention -- Vue's own listener name
const sortBound = { 'onUpdate:sortBy': () => {} };

/*
 * `headers` is typed on the row; the generic component's mount signature only knows `object`,
 * so the cast says what the template already checks.
 */
const mountTable = (
    props: Record<string, unknown> = {},
    attributes: Record<string, unknown> = {}
) =>
    mount(DataTable, {
        props: {
            headers: headers as CoreDataTableHeader<object>[],
            items,
            caption: 'Things',
            ...props
        },
        attrs: attributes,
        global: { plugins: [vuetify, i18n] }
    });

describe('DataTable — the name and the busy flag', () => {
    it('names the region around the table after the caption', () => {
        const region = mountTable().find('[role=region]');

        expect(region.attributes('aria-label')).toBe('Things');
        expect(region.attributes('aria-busy')).toBeUndefined();
    });

    it('flags the region busy while loading', () => {
        expect(mountTable({ loading: true }).find('[role=region]').attributes('aria-busy')).toBe(
            'true'
        );
    });
});

describe('DataTable — a cell whose slot renders nothing', () => {
    it('draws the empty glyph for a column that reads no field, never the row’s own value', () => {
        const wrapper = mount(DataTable, {
            props: {
                headers: headers as CoreDataTableHeader<object>[],
                items: [{ id: 'a', name: 'Alpha', actions: { revoke: false } }],
                caption: 'Things'
            },
            // The shape of a row with nothing left to do: a button under a `v-if` that is false.
            slots: { 'item.actions': '<button v-if="false">Revoke</button>' },
            global: { plugins: [vuetify, i18n] }
        });

        expect(wrapper.findAll('tbody td').at(-1)?.text()).toBe('—');
    });
});

describe('DataTable — the headers', () => {
    it('leaves every header inert when no caller bound a sort model', () => {
        const heads = mountTable().findAll('th');

        expect(heads[0].classes()).not.toContain('v-data-table__th--sortable');
        expect(heads[0].attributes('tabindex')).toBeUndefined();
        expect(heads[1].classes()).not.toContain('v-data-table__th--sortable');
        expect(heads[1].attributes('tabindex')).toBeUndefined();
    });

    it('makes a field column sortable, and a synthetic one still inert, once a caller opts in', () => {
        const heads = mountTable({ sortBy: [] }, sortBound).findAll('th');

        expect(heads[0].classes()).toContain('v-data-table__th--sortable');
        expect(heads[0].attributes('tabindex')).toBe('0');
        expect(heads[1].classes()).not.toContain('v-data-table__th--sortable');
        expect(heads[1].attributes('tabindex')).toBeUndefined();
    });

    describe('with no rows', () => {
        afterEach(() => {
            vuetify.locale.current.value = 'en';
        });

        it('shows Vuetify’s own loading text while loading, when the caller overrides nothing', () => {
            // Vuetify draws the loading row only when there are no rows.
            const text = mountTable({ items: [], loading: true }).text();

            // Asked of Vuetify's own translator, so the test never restates its copy. The old hard-coded default is gone.
            expect(text).toContain(vuetify.locale.t('$vuetify.dataIterator.loadingText'));
            expect(text).not.toContain('Loading...');
        });

        it('shows Vuetify’s own no-data text in the current locale, not a hard-coded English one', () => {
            // Italian, because the old default "No data available" equals Vuetify's English text.
            vuetify.locale.current.value = 'it';

            const text = mountTable({ items: [] }).text();

            expect(text).toContain(vuetify.locale.t('$vuetify.noDataText'));
            expect(text).not.toContain('No data available');
        });
    });
});

describe('DataTable — server sort', () => {
    const rows: Row[] = [
        { id: 'b', name: 'Beta' },
        { id: 'a', name: 'Alpha' }
    ];
    const twoFields: CoreDataTableHeader<Row>[] = [
        { title: 'Name', key: 'name' },
        { title: 'Id', key: 'id' }
    ];

    it('makes only the columns the API can sort by sortable', () => {
        const heads = mountTable(
            { headers: twoFields, sortBy: [], serverSortKeys: ['name'] },
            sortBound
        ).findAll('th');

        expect(heads[0].classes()).toContain('v-data-table__th--sortable');
        expect(heads[1].classes()).not.toContain('v-data-table__th--sortable');
    });

    it('does not reorder the rows it holds: the server did that', () => {
        const wrapper = mountTable(
            {
                headers: twoFields,
                items: rows,
                sortBy: [{ key: 'name', order: 'asc' }],
                serverSortKeys: ['name']
            },
            sortBound
        );

        expect(wrapper.findAll('[data-test=list-row]').map((row) => row.find('td').text())).toEqual(
            ['Beta', 'Alpha']
        );
    });

    it('sorts client-side, as before, when no server keys are given', () => {
        const wrapper = mountTable(
            { headers: twoFields, items: rows, sortBy: [{ key: 'name', order: 'asc' }] },
            sortBound
        );

        expect(wrapper.findAll('[data-test=list-row]').map((row) => row.find('td').text())).toEqual(
            ['Alpha', 'Beta']
        );
    });
});

describe('DataTable — keyboard selection', () => {
    it('leaves a table without a v-model out of the tab order', () => {
        const row = mountTable().find('[data-test=list-row]');

        expect(row.attributes('tabindex')).toBeUndefined();
        expect(row.attributes('aria-selected')).toBeUndefined();
    });

    it('selects a focused row on Enter and on Space, like a click', async () => {
        const wrapper = mountTable({ modelValue: undefined }, selectable);
        const rows = wrapper.findAll('[data-test=list-row]');

        expect(rows[0].attributes('tabindex')).toBe('0');
        expect(rows[0].attributes('aria-selected')).toBe('false');

        await rows[0].trigger('keydown', { key: 'Enter' });
        await rows[1].trigger('keydown', { key: ' ' });

        expect(wrapper.emitted('update:modelValue')).toEqual([['a'], ['b']]);
    });

    it('ignores a key pressed inside a control the row contains', async () => {
        const wrapper = mount(DataTable, {
            props: {
                headers: headers as CoreDataTableHeader<object>[],
                items,
                caption: 'Things',
                modelValue: undefined
            },
            attrs: selectable,
            slots: { 'item.actions': '<button data-test="inner">x</button>' },
            global: { plugins: [vuetify, i18n] }
        });

        await wrapper.find('[data-test=inner]').trigger('keydown', { key: 'Enter' });

        expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    });

    it('marks the selected row', async () => {
        const wrapper = mountTable({ modelValue: 'b' }, selectable);
        await nextRenderTick(wrapper);

        expect(wrapper.findAll('[data-test=list-row]')[1].attributes('aria-selected')).toBe('true');
    });
});

describe('DataTable — header options and loading', () => {
    it('renders a fixed-start header on its th and td', () => {
        const wrapper = mount(DataTable, {
            props: {
                headers: [
                    { title: 'Name', key: 'name', fixed: 'start', width: '12rem' }
                ] as CoreDataTableHeader<object>[],
                items,
                caption: 'Things'
            },
            global: { plugins: [vuetify, i18n] }
        });

        expect(wrapper.find('th.v-data-table-column--fixed').exists()).toBe(true);
        expect(wrapper.find('td.v-data-table-column--fixed').exists()).toBe(true);
    });

    it('keeps the header legible while loading: the table is fixed-header', () => {
        expect(mountTable({ loading: true }).find('.v-table--fixed-header').exists()).toBe(true);
    });
});

describe('DataTable — the number of results, said aloud', () => {
    beforeAll(() => loadLocale('en'));

    it.each([
        [0, 'No results'],
        [1, '1 result'],
        [12, '12 results']
    ])('announces %i as "%s"', (total, said) => {
        expect(mountTable({ total }).get('[role=status]').text()).toBe(said);
    });

    it('says nothing while it loads, so an unchanged number is said again after', () => {
        expect(mountTable({ total: 2, loading: true }).get('[role=status]').text()).toBe('');
    });

    it('stays silent for a page that gives no total', () => {
        expect(mountTable().find('[role=status]').exists()).toBe(false);
    });
});

describe('DataTable — a caller’s own attributes', () => {
    it('puts them on the named region, beside the results line', () => {
        const wrapper = mountTable({ total: 2 }, { class: 'mt-4' });

        expect(wrapper.get('[role=region]').classes()).toContain('mt-4');
    });
});
