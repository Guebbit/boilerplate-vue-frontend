/**
 * Display formatters.
 *
 * Written because the first mutation run scored this file 0%: every one of its mutants survived,
 * since nothing in the suite called it at all. These are the functions every detail page renders
 * through, and each one has a fallback branch that only shows up when data is missing — which is
 * exactly the case nobody clicks through by hand.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    EMPTY_VALUE,
    formatText,
    formatDate,
    formatDateTime,
    formatDay,
    formatUtcDate,
    formatDeadline,
    formatCurrency,
    formatPercent,
    formatFlag,
    formatMegabytes,
    formatTime,
    formatUptime,
    formatAddressLine,
    formatCountry
} from '@/infrastructure/utils/formatters';
import { loadLocale } from '@/i18n';

describe('formatText', () => {
    it('returns the text unchanged when it has content', () => {
        expect(formatText('Gadget')).toBe('Gadget');
    });

    it('falls back for undefined, null and empty strings', () => {
        expect(formatText()).toBe(EMPTY_VALUE);
        expect(formatText(null)).toBe(EMPTY_VALUE);
        expect(formatText('')).toBe(EMPTY_VALUE);
    });

    it('treats whitespace-only text as empty', () => {
        expect(formatText('   ')).toBe(EMPTY_VALUE);
    });

    it('keeps surrounding whitespace on text that is not blank', () => {
        expect(formatText('  Gadget  ')).toBe('  Gadget  ');
    });
});

describe('formatDateTime', () => {
    it('formats an ISO datetime into a localized string', () => {
        const formatted = formatDateTime('2026-08-05T10:30:00.000Z');

        expect(formatted).not.toBe(EMPTY_VALUE);
        expect(formatted).toContain('2026');
    });

    it('falls back for undefined, null and empty input', () => {
        expect(formatDateTime()).toBe(EMPTY_VALUE);
        expect(formatDateTime(null)).toBe(EMPTY_VALUE);
        expect(formatDateTime('')).toBe(EMPTY_VALUE);
    });
});

describe('formatDate', () => {
    it('formats an ISO datetime into a localized date', () => {
        const formatted = formatDate('2026-08-05T10:30:00.000Z');

        expect(formatted).not.toBe(EMPTY_VALUE);
        expect(formatted).toContain('2026');
    });

    it('drops the time part that formatDateTime keeps', () => {
        // The whole reason both exist: table columns want the date alone. `10:30` must not survive.
        expect(formatDate('2026-08-05T10:30:00.000Z')).not.toContain('30');
    });

    it('falls back for undefined, null and empty input', () => {
        expect(formatDate()).toBe(EMPTY_VALUE);
        expect(formatDate(null)).toBe(EMPTY_VALUE);
        expect(formatDate('')).toBe(EMPTY_VALUE);
    });
});

/**
 * Makes every date formatted without an explicit `timeZone` read in `zone`.
 *
 * `process.env.TZ` cannot do this: Stryker runs Vitest in worker threads, where `process.env` is
 * a copy and the zone never changes. Both formatting paths of `formatDateTime` are covered:
 * `Intl.DateTimeFormat` (with a `format`) and `Date#toLocaleString` (without one).
 * @param zone - IANA zone the browser is pretended to be in.
 */
const pretendBrowserZone = (zone: string) => {
    const RealDateTimeFormat = Intl.DateTimeFormat;
    vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(function (
        locales?: Intl.LocalesArgument,
        options?: Intl.DateTimeFormatOptions
    ) {
        return new RealDateTimeFormat(locales, { timeZone: zone, ...options });
    });
    const realToLocaleString = Date.prototype.toLocaleString;
    vi.spyOn(Date.prototype, 'toLocaleString').mockImplementation(function (
        this: Date,
        locales,
        options
    ) {
        return realToLocaleString.call(this, locales, { timeZone: zone, ...options });
    });
};

describe('formatUtcDate', () => {
    it('prints the UTC day of a deadline east of UTC, where the local date is already the next', () => {
        pretendBrowserZone('Pacific/Auckland');
        const deadline = '2026-10-30T23:59:59.999Z';

        expect(formatDate(deadline)).toContain('31');
        expect(formatUtcDate(deadline)).toContain('30');
        expect(formatUtcDate(deadline)).not.toContain('31');
    });

    it('prints the month in words and no time of day, whatever zone the browser is in', () => {
        pretendBrowserZone('Pacific/Auckland');

        const printed = formatUtcDate('2026-12-05T23:59:59.999Z');

        expect(printed).toContain('5');
        expect(printed).toContain('2026');
        expect(printed).toMatch(/december|dicembre/i);
        expect(printed).not.toMatch(/\d:\d\d/);
    });

    it('falls back for undefined, null and empty input', () => {
        expect(formatUtcDate()).toBe(EMPTY_VALUE);
        expect(formatUtcDate(null)).toBe(EMPTY_VALUE);
        expect(formatUtcDate('')).toBe(EMPTY_VALUE);
    });
});

describe('formatDeadline', () => {
    const midnightUtc = '2026-05-05T00:00:00.000Z';

    it('west of UTC prints the evening before, with its time and zone', () => {
        pretendBrowserZone('America/New_York');

        const printed = formatDeadline(midnightUtc);

        expect(printed).toContain('May\u00A04');
        expect(printed).not.toContain('May\u00A05');
        expect(printed).toContain('20:00');
        expect(printed).toMatch(/EDT|GMT-4/);
    });

    it('east of UTC prints the next day at noon', () => {
        pretendBrowserZone('Pacific/Auckland');

        const printed = formatDeadline(midnightUtc);

        expect(printed).toContain('May\u00A05');
        expect(printed).toContain('12:00');
    });

    it('never splits a day from its month: a line may break only after a comma', async () => {
        pretendBrowserZone('Europe/Rome');
        /** A plain space with no comma before it: the one place a line must not break. */
        const loose = /(?<!,) /;

        const english = formatDeadline(midnightUtc);
        expect(english).toContain('May\u00A05, 2026');
        expect(english).not.toMatch(loose);

        await loadLocale('it');
        try {
            const italian = formatDeadline(midnightUtc);
            expect(italian).toContain('5\u00A0mag');
            expect(italian).toContain(', ');
            expect(italian).not.toMatch(loose);
        } finally {
            await loadLocale('en');
        }
    });

    it('prints the month as a word in the active language', async () => {
        pretendBrowserZone('Europe/Rome');
        await loadLocale('it');

        try {
            expect(formatDeadline(midnightUtc)).toMatch(/mag/i);
        } finally {
            await loadLocale('en');
        }
    });

    it('falls back for undefined, null and empty input', () => {
        expect(formatDeadline()).toBe(EMPTY_VALUE);
        expect(formatDeadline(null)).toBe(EMPTY_VALUE);
        expect(formatDeadline('')).toBe(EMPTY_VALUE);
    });
});

describe('formatCurrency', () => {
    it('formats an amount with its own two decimals and a currency symbol', () => {
        const formatted = formatCurrency('1234.50', 'EUR');

        expect(formatted).toMatch(/1.234[,.]50/);
        expect(formatted).toMatch(/€|EUR/);
    });

    it('honours an explicit currency code', () => {
        expect(formatCurrency('10.00', 'USD')).toMatch(/\$|USD/);
    });

    it('honours explicit Intl options', () => {
        expect(formatCurrency('10.00', 'EUR', { minimumFractionDigits: 0 })).not.toContain('.00');
    });

    it('degrades to a plain number format for an invalid currency code', () => {
        const formatted = formatCurrency('10.00', 'NOT-A-CURRENCY');

        expect(formatted).not.toBe(EMPTY_VALUE);
        expect(formatted).toContain('10');
    });

    it('degrades to a plain number format for an empty currency code', () => {
        expect(formatCurrency('10.00', '')).toContain('10');
    });

    it('falls back for anything that is not a string', () => {
        expect(formatCurrency(undefined, 'EUR')).toBe(EMPTY_VALUE);
        expect(formatCurrency(null, 'EUR')).toBe(EMPTY_VALUE);
    });

    it('formats zero rather than treating it as missing', () => {
        expect(formatCurrency('0.00', 'EUR')).not.toBe(EMPTY_VALUE);
    });

    it('shows no decimals for a zero-exponent amount (JPY "1000")', () => {
        const formatted = formatCurrency('1234', 'JPY');

        // `,` is the thousands separator here, not a decimal mark: only `.` would be one.
        expect(formatted).not.toMatch(/\.\d/);
        expect(formatted).toMatch(/¥|JPY/);
    });

    it('shows three decimals for a three-exponent amount (KWD "1234.500")', () => {
        expect(formatCurrency('1234.500', 'KWD')).toMatch(/1.234[,.]500/);
    });

    /**
     * The places come from the text, not from `Intl`'s own table, which rounds these to none.
     */
    it.each([
        ['HUF', '1234.50', /1.234[,.]50/],
        ['IDR', '1234.50', /1.234[,.]50/],
        ['IQD', '1234.500', /1.234[,.]500/]
    ])('keeps the places of a %s amount where Intl would drop them', (code, amount, shown) => {
        expect(formatCurrency(amount, code)).toMatch(shown);
    });

    it('does not round an amount a float could not hold', () => {
        expect(formatCurrency('9007199254740993.01', 'EUR')).toMatch(/9.007.199.254.740.993[,.]01/);
    });
});

describe('formatPercent', () => {
    it('formats a whole-number rate with no decimal point', () => {
        expect(formatPercent(0.22)).toContain('22');
        expect(formatPercent(0.22)).toContain('%');
    });

    /**
     * The bug this function exists to fix: `Math.round(rate * 100)` showed 5.5% as "6%", losing
     * the digit that tells it apart from an actual 6% rate.
     */
    it('rounds a fractional rate instead of dropping the fraction', () => {
        // Locale-tolerant on the decimal separator, same reasoning as formatCurrency's own tests.
        expect(formatPercent(0.055)).toMatch(/5[,.]5\s?%/);
        expect(formatPercent(0.055)).not.toMatch(/^6\s?%$/);
    });

    it('falls back for anything that is not a number', () => {
        expect(formatPercent()).toBe(EMPTY_VALUE);
        expect(formatPercent(null)).toBe(EMPTY_VALUE);
    });

    it('formats zero rather than treating it as missing', () => {
        expect(formatPercent(0)).not.toBe(EMPTY_VALUE);
    });
});

describe('formatTime', () => {
    it('renders a time of day rather than a whole timestamp', () => {
        const formatted = formatTime('2026-02-03T14:05:09.000Z');

        // The date must not appear — this is the column where a timestamp is noise.
        expect(formatted).not.toContain('2026');
        expect(formatted).toMatch(/\d{1,2}[.:]\d{2}/);
    });

    it('falls back for undefined and null', () => {
        expect(formatTime()).toBe(EMPTY_VALUE);
        expect(formatTime(null)).toBe(EMPTY_VALUE);
    });
});

describe('formatMegabytes', () => {
    it('rounds bytes to whole megabytes and names the unit', () => {
        expect(formatMegabytes(44 * 1024 * 1024)).toBe('44 MB');
    });

    it('rounds rather than truncating', () => {
        // 1.7 MB is nearer 2 than 1; truncation would report a leak as flat.
        expect(formatMegabytes(Math.round(1.7 * 1024 * 1024))).toBe('2 MB');
    });

    it('renders zero rather than treating it as missing', () => {
        expect(formatMegabytes(0)).toBe('0 MB');
    });

    it('falls back for undefined and null', () => {
        expect(formatMegabytes()).toBe(EMPTY_VALUE);
        expect(formatMegabytes(null)).toBe(EMPTY_VALUE);
    });
});

describe('formatFlag', () => {
    it('picks the true label', () => {
        expect(formatFlag(true, 'Active', 'Inactive')).toBe('Active');
    });

    it('picks the false label', () => {
        expect(formatFlag(false, 'Active', 'Inactive')).toBe('Inactive');
    });

    it('falls back for undefined and null, which are not "false"', () => {
        expect(formatFlag(undefined, 'Active', 'Inactive')).toBe(EMPTY_VALUE);
        expect(formatFlag(null, 'Active', 'Inactive')).toBe(EMPTY_VALUE);
    });
});

describe('formatUptime', () => {
    it('falls back for undefined', () => {
        expect(formatUptime()).toBe(EMPTY_VALUE);
    });

    it('renders minutes alone under an hour', () => {
        expect(formatUptime(300)).toBe('5m');
    });

    it('renders zero minutes rather than treating it as missing', () => {
        expect(formatUptime(0)).toBe('0m');
    });

    it('renders hours and minutes once past an hour', () => {
        expect(formatUptime(7500)).toBe('2h 5m');
    });
});

/**
 * The two bindings this module exists for, asserted at their fallback edge.
 *
 * Both are `||`/`??` expressions whose right-hand side only runs in a configuration the suite
 * never otherwise reaches — an unset env var, an i18n runtime with no active locale. They are one
 * character each and invisible in review, and getting either backwards is not a crash: it is every
 * date on every page silently rendered in the wrong locale, or the fallback glyph printed as the
 * literal string `undefined`.
 */
describe('the app-shaped bindings', () => {
    beforeEach(() => {
        vi.resetModules();
    });

    afterEach(() => {
        vi.doUnmock('@/i18n');
    });

    it('falls back to an em dash when VITE_APP_EMPTY_VALUE is unset', async () => {
        vi.stubEnv('VITE_APP_EMPTY_VALUE', undefined);

        const { EMPTY_VALUE: fallback } = await import('@/infrastructure/utils/formatters');

        expect(fallback).toBe('—');
    });

    it('takes the configured glyph when the deployment sets one', async () => {
        vi.stubEnv('VITE_APP_EMPTY_VALUE', 'N/A');

        const { EMPTY_VALUE: configured } = await import('@/infrastructure/utils/formatters');

        expect(configured).toBe('N/A');
    });

    it('passes undefined rather than an empty string when no locale is active', async () => {
        /**
         * `Intl` treats `undefined` as "use the runtime default" and `''` as a RangeError, so the
         * `|| undefined` is what keeps a locale-less boot from throwing on the first date.
         */
        vi.doMock('@/i18n', () => ({ getCurrentLocale: () => '' }));

        const { formatDateTime: withoutLocale } = await import('@/infrastructure/utils/formatters');

        expect(() => withoutLocale('2026-08-12T10:00:00.000Z')).not.toThrow();
        expect(withoutLocale('2026-08-12T10:00:00.000Z')).not.toBe(EMPTY_VALUE);
    });
});

describe('formatAddressLine', () => {
    const address = { street: 'Via Roma 1', zip: '20100', city: 'Milano', country: 'IT' };

    it('prints the addressee first when there is one', () => {
        expect(formatAddressLine({ ...address, fullName: 'Ada Lovelace' })).toBe(
            'Ada Lovelace, Via Roma 1, 20100 Milano, Italy'
        );
    });

    it('starts at the street when nobody is named', () => {
        expect(formatAddressLine(address)).toBe('Via Roma 1, 20100 Milano, Italy');
    });

    it('is undefined with no address at all', () => {
        expect(formatAddressLine(undefined)).toBeUndefined();
        expect(formatAddressLine(null)).toBeUndefined();
    });
});

describe('formatCountry', () => {
    it('prints the country as its name in the viewing language', () => {
        expect(formatCountry('IT')).toBe('Italy');
    });

    it('falls back to the code the runtime cannot resolve', () => {
        expect(formatCountry('ZZZZ')).toBe('ZZZZ');
    });

    it('is empty for an absent code', () => {
        expect(formatCountry(undefined)).toBe('');
        expect(formatCountry('')).toBe('');
    });
});

describe('formatDay', () => {
    it.each(['Pacific/Auckland', 'America/Los_Angeles', 'UTC'])(
        'prints a plain day as that day in %s, with no time and no shift',
        (zone) => {
            pretendBrowserZone(zone);

            const printed = formatDay('2026-12-01');

            expect(printed).toContain('1');
            expect(printed).toContain('2026');
            expect(printed).not.toMatch(/\d:\d\d/);
            // West of UTC, a date-only string read in the local zone would be 30 November.
            expect(printed).not.toContain('30');
        }
    );

    it('falls back for undefined, null and empty input', () => {
        expect(formatDay()).toBe(EMPTY_VALUE);
        expect(formatDay(null)).toBe(EMPTY_VALUE);
        expect(formatDay('')).toBe(EMPTY_VALUE);
    });
});
