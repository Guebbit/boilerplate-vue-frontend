// requires-any-module
/**
 * The UI-guidelines register (`scripts/audit/ui-guidelines/register.yaml`) cannot rot: every row
 * names a thing that exists. A lint rule that is not configured, a spec or Cypress file that was
 * deleted, an audit item nobody wrote, a Vercel line with no row: each fails here.
 *
 * Sources: the plan's two tables (the rules, and what the app excludes), kept as {@link WIG_LINES}
 * below. Add a line there when the register triages a new one.
 *
 * @see docs/build/ai-auditing.md
 */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { ESLint } from 'eslint';
import { parse } from 'yaml';
import { CHECKS, registerSchema, type RegisterRow } from './ui-guidelines-register.schema';

/** The repo root (tests run from it). */
const ROOT = process.cwd();

/** A `.vue` file under `src/` that every rule of the group applies to. */
const PROBE_FILE = 'src/modules/products/views/ProductEdit.vue';

/** The audit this register belongs to. */
const OWN_AUDIT = 'ui-guidelines';

/**
 * Audits that live outside this repo's `scripts/audit/`, and where their item is read instead:
 * a directory that must exist here, or `undefined` when the paired backend holds it.
 */
const EXTERNAL_AUDITS: Record<string, string | undefined> = {
    lighthouse: 'scripts/lighthouse',
    'compliance-frontend': undefined
};

/**
 * Every line of Vercel's `command.md` the register triages (one row or an excluded row each).
 * A line outside this list is not a rule of the guidelines (headings, prose).
 */
const WIG_LINES = [
    16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 31, 32, 33, 34, 35, 39, 40, 41, 42, 43, 44, 45,
    46, 47, 48, 49, 53, 54, 55, 56, 57, 58, 59, 60, 64, 65, 66, 67, 68, 69, 73, 74, 75, 76, 80, 81,
    82, 86, 87, 88, 89, 90, 91, 92, 93, 97, 98, 99, 100, 104, 105, 106, 107, 108, 109, 110, 114,
    115, 116, 120, 121, 122, 126, 127, 128, 129, 133, 134, 135, 139, 140, 144, 145, 146, 147, 148,
    149, 150, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167
];

/** The register file as `yaml` reads it, before the schema has looked at it. */
const rawRegister: unknown = parse(
    readFileSync(path.join(ROOT, 'scripts/audit/ui-guidelines/register.yaml'), 'utf8')
);

/** The register, parsed and checked. */
const register = registerSchema.parse(rawRegister);

/** The audit skill's text, for the items an `audit` row names. */
const skillText = readFileSync(path.join(ROOT, 'scripts/audit/ui-guidelines/SKILL.md'), 'utf8');

/** The ids of the Vercel lines a `wig:` source covers: `wig:126-127` is two. */
const linesOf = (source: string): number[] => {
    const match = /^wig:(\d+)(?:-(\d+))?$/.exec(source);
    if (!match?.[1]) return [];
    const first = Number(match[1]);
    const last = Number(match[2] ?? match[1]);
    return Array.from({ length: last - first + 1 }, (_, index) => first + index);
};

/** The rows of one kind. */
const rowsOf = (check: RegisterRow['check']) => register.rows.filter((row) => row.check === check);

/** The rule ids the lint configures (not `off`) for a `.vue` file under `src/`. */
const configuredRules = async (): Promise<Set<string>> => {
    const config = (await new ESLint().calculateConfigForFile(PROBE_FILE)) as {
        rules?: Record<string, unknown>;
    }; // narrowed by ESLint's documented return: the merged config of the file, `rules` by id
    return new Set(
        Object.entries(config.rules ?? {})
            .filter(([, setting]) => {
                const severity: unknown = Array.isArray(setting)
                    ? (setting as unknown[])[0]
                    : setting; // a rule setting is `severity` or `[severity, ...options]`
                return severity !== 0 && severity !== 'off';
            })
            .map(([id]) => id)
    );
};

/**
 * Whether an `audit` row's item exists: an item of this audit in `SKILL.md`, an item of a sibling
 * audit in its own `SKILL.md`, or the external place the table above names.
 */
const auditItemExists = (where: string): boolean => {
    const [audit = '', item = ''] = where.split(':', 2);
    if (audit === OWN_AUDIT) return new RegExp(String.raw`\*\*${item}\b`).test(skillText);
    if (audit in EXTERNAL_AUDITS) {
        const location = EXTERNAL_AUDITS[audit];
        return location === undefined || existsSync(path.join(ROOT, location));
    }
    const file = path.join(ROOT, 'scripts/audit', audit, 'SKILL.md');
    return existsSync(file) && readFileSync(file, 'utf8').includes(item);
};

describe('ui-guidelines register: the rows name real things', () => {
    it('is read, so an empty register cannot pass', () => {
        expect(register.rows.length).toBeGreaterThan(100);
        const empty = CHECKS.filter((check) => rowsOf(check).length === 0);

        expect(empty).toEqual([]);
    });

    it('names only ESLint rules the lint configures', async () => {
        const configured = await configuredRules();
        const missing = rowsOf('eslint')
            .filter((row) => !configured.has(row.where))
            .map((row) => `${row.id}: ${row.where}`);

        expect(missing).toEqual([]);
    });

    it.each(['vitest', 'cypress'] as const)('names only %s files that exist', (check) => {
        const missing = rowsOf(check)
            .filter((row) => !existsSync(path.join(ROOT, row.where)))
            .map((row) => `${row.id}: ${row.where}`);

        expect(missing).toEqual([]);
    });

    it('names only audit items that exist', () => {
        const missing = rowsOf('audit')
            .filter((row) => !auditItemExists(row.where))
            .map((row) => `${row.id}: ${row.where}`);

        expect(missing).toEqual([]);
    });

    it('gives every excluded row a reason of its own', () => {
        const bare = rowsOf('excluded').filter((row) => row.where.length < 20);

        expect(bare).toEqual([]);
    });
});

describe('ui-guidelines register: every Vercel line has a row', () => {
    it('covers each triaged line', () => {
        const covered = new Set(register.rows.flatMap((row) => linesOf(row.source)));
        const missing = WIG_LINES.filter((line) => !covered.has(line));

        expect(missing).toEqual([]);
    });

    it('lists no line the spec does not know, so a typo in a source fails', () => {
        const known = new Set(WIG_LINES);
        const stray = register.rows
            .flatMap((row) => linesOf(row.source))
            .filter((line) => !known.has(line));

        expect(stray).toEqual([]);
    });
});

describe('ui-guidelines register: the checks bite', () => {
    it('refuses a renamed ESLint rule', async () => {
        const configured = await configuredRules();

        expect(configured.has('local/field-autofill')).toBe(true);
        expect(configured.has('local/field-autofill-renamed')).toBe(false);
    });

    it('refuses an audit item that is not in SKILL.md', () => {
        expect(auditItemExists('ui-guidelines:G1')).toBe(true);
        expect(auditItemExists('ui-guidelines:G99')).toBe(false);
        expect(auditItemExists('design-manual:D99')).toBe(false);
    });

    it('reads a range of Vercel lines', () => {
        expect(linesOf('wig:126-127')).toEqual([126, 127]);
        expect(linesOf('wcag:2.4.11')).toEqual([]);
    });
});
