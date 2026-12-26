/**
 * The first-paint JavaScript stays small enough that a first load does not pay for the whole app.
 *
 * Runs a real production build (`vite build`, into a scratch output directory so it never
 * collides with a developer's own `dist/`) and inspects what actually ships: `index.html`'s
 * `<script>` and `<link rel="modulepreload">` tags name the JS set every visitor downloads before
 * anything else runs (the entry plus the chunks it statically imports), unlike a lazy route or
 * module chunk that only loads when visited.
 *
 * ── Why a budget, and why this number ────────────────────────────────────────────────────────
 * Before the schemas loaded lazily, `@api/schemas` (the generated Zod contract, ~1,700 schemas)
 * was imported at module scope from every domain's `<module>/response-schemas.ts`, so it rode into the
 * entry chunk whether or not a build ever validated a response with it. Measured on this branch
 * before the fix: 767 KB raw / 171 KB gzip. After moving the schemas behind a lazy `import()`
 * (`main.ts`, gated on `shouldValidateResponses()`) and stripping their generated `.describe()`
 * calls (`scripts/contracts/strip-schema-descriptions.ts`): 407 KB raw / 132 KB gzip.
 *
 * The build is forced to NODE_ENV=production: Vitest sets `test`, and a dev build both inflates
 * the first paint and hides production-only imports. A zod value import in `validate.ts`
 * (reached only when `isReportOnly()`) once took the real entry to 512 KB unseen. The first-paint
 * set (entry plus modulepreloads) is what both budgets below measure.
 *
 * The budget below (see `ENTRY_CHUNK_BUDGET_BYTES`) counts the entry PLUS the modulepreloads,
 * since the bundler may move shared code between the two. It is far under the pre-fix number, so
 * a schema import (or an equally large dependency) finding its way back into the first paint
 * fails this test instead of shipping silently.
 *
 * ── Why two tests, raw and compressed ───────────────────────────────────────────────────────
 * Raw catches a big file landing in the first paint: the schema chunk is 561 KiB raw but only
 * 42 KiB compressed, so a compressed budget alone would let it in. Compressed checks what the
 * network carries against a published target (see the gzip test for the level and the number).
 *
 * @see https://infrequently.org/2025/11/performance-inequality-gap-2026/
 * @see https://web.dev/articles/your-first-performance-budget
 */

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { enabledModules } from '@/modules';
import { NO_REFRESH_ROUTES } from '@api/route-hints';

/**
 * Raw bytes the first paint's JavaScript must stay under: the entry script plus every
 * `<link rel="modulepreload">` in `index.html`. The headroom is for module manifests: each lazy
 * slot entry or route costs a few dozen bytes in the entry. It stays far under what a schema or a
 * page-sized dependency costs, which is what this budget exists to catch.
 */
const ENTRY_CHUNK_BUDGET_BYTES = 704 * 1024;

/**
 * Gzip bytes the first paint may send: 307 KiB, the 2026 figure for a phone that is usable in 3 s
 * with little JS (Russell, first @see above).
 */
const GZIP_BUDGET_BYTES = 307 * 1024;

/** The repo root — this file lives two levels under it. */
const ROOT = path.resolve(import.meta.dirname, '..', '..');

/**
 * The entry script's `/assets/<file>.js` path, exactly as `index.html` references it — the one
 * script tag `type="module"` marks, since that is what a browser executes on load rather than on
 * a later navigation.
 */
const entryScriptPath = (html: string): string => {
    const match = /<script type="module"[^>]*\ssrc="([^"]+)"/.exec(html);
    if (!match)
        throw new Error('index.html has no module entry script — build output changed shape');
    return match[1];
};

/**
 * Every JS file `index.html` makes the browser fetch before the app runs: the module entry and the
 * modulepreloads. The bundler decides how much of the shared code lands in the entry itself and
 * how much in preloaded chunks, so the entry file alone cannot show a regression.
 */
const firstPaintScripts = (html: string): string[] => [
    entryScriptPath(html),
    ...[...html.matchAll(/<link rel="modulepreload"[^>]*\shref="([^"]+)"/g)].map(
        (match) => match[1]
    )
];

describe('entry chunk budget', () => {
    let buildOutputDirectory: string;
    let html: string;

    /**
     * One production build serves every assertion below — `vite build`'s own cost (a handful of
     * seconds) is why this is a `beforeAll`, not a `beforeEach`.
     */
    beforeAll(() => {
        buildOutputDirectory = mkdtempSync(path.join(tmpdir(), 'entry-chunk-budget-'));
        /**
         * The locally-installed `vite` binary directly, not `npx vite`: this runs inside the
         * unit-test suite, so it must not depend on npm resolving or fetching anything.
         * `vite build --outDir <dir>`: https://vite.dev/guide/cli.html#build
         */
        execFileSync(
            path.join(ROOT, 'node_modules', '.bin', 'vite'),
            ['build', '--outDir', buildOutputDirectory],
            /**
             * Vitest sets NODE_ENV=test, which would make this a DEV build (devtools, dev builds
             * of vue-router and vue-i18n) and hide what `isReportOnly()` pulls in under PROD.
             */
            { cwd: ROOT, stdio: 'ignore', env: { ...process.env, NODE_ENV: 'production' } }
        );
        html = readFileSync(path.join(buildOutputDirectory, 'index.html'), 'utf8');
    }, 120_000);

    afterAll(() => {
        rmSync(buildOutputDirectory, { recursive: true, force: true });
    });

    it('keeps the first-paint scripts under the raw-byte budget', () => {
        const size = firstPaintScripts(html).reduce(
            (sum, script) => sum + statSync(path.join(buildOutputDirectory, script)).size,
            0
        );

        /**
         * Byte counts in the failure message: the budget and the regression are both easier to
         * read as KB than as a bare byte count.
         */
        expect(size, `first-paint JS grew to ${(size / 1024).toFixed(1)} KB`).toBeLessThanOrEqual(
            ENTRY_CHUNK_BUDGET_BYTES
        );
    });

    it('keeps the first-paint scripts under the gzip budget', () => {
        /**
         * Level 1 matches nginx: `docker/nginx.conf` sets no `gzip_comp_level`, so nginx uses its
         * default of 1. Sizes are summed per file, as the browser fetches them one by one.
         * https://nodejs.org/api/zlib.html#zlibgzipsyncbuffer-options
         */
        const size = firstPaintScripts(html).reduce(
            (sum, script) =>
                sum +
                gzipSync(readFileSync(path.join(buildOutputDirectory, script)), { level: 1 })
                    .length,
            0
        );
        const kib = (size / 1024).toFixed(0);

        // A suggestion only: the stricter targets are derived from the published one, never failing.
        // eslint-disable-next-line no-console -- the suggestion must reach the terminal, it is not a failure
        console.info(
            `first paint sends ${kib} KiB gzip · fails above 307 KiB (phone, 3 s) · 2 s phone ≈175 KiB, 1 s desktop ≈110 KiB, 1 s phone ≈50 KiB (derived; 1 s needs SSR/prerender, see docs)`
        );

        expect(size, `first-paint JS gzips to ${kib} KiB`).toBeLessThanOrEqual(GZIP_BUDGET_BYTES);
    });

    it('does not eagerly load the response-schema contract chunk', () => {
        /**
         * The schema chunk is real (the bundler names it after its source, `contracts/rest.generated/schemas.zod.ts`) — this
         * fails closed if the split silently stops happening, not just if it stays but loads early.
         */
        const schemaChunk = readdirSync(path.join(buildOutputDirectory, 'assets')).find((file) =>
            /^schemas\.zod-.*\.js$/.test(file)
        );
        expect(schemaChunk, 'no schemas.zod-*.js chunk in the build output').toBeDefined();

        /**
         * `<script>` and `<link rel="modulepreload">` are what the browser fetches before or at
         * parse time; a dynamic `import()` elsewhere in the entry chunk's SOURCE is fine — that's
         * the lazy load itself — so this checks the HTML shell, not the entry chunk's text.
         */
        expect(html).not.toContain(schemaChunk);
    });

    it('does not eagerly load the generated route table', () => {
        /**
         * The table (`contracts/rest.generated/routes.ts`) grows with every operation, and only the
         * response checks read it, after mount. `schemaName:` is how one of its rows is written;
         * the code that reads a row writes `.schemaName`.
         */
        const assets = path.join(buildOutputDirectory, 'assets');
        const chunks = readdirSync(assets).filter(
            (file) =>
                file.endsWith('.js') &&
                readFileSync(path.join(assets, file), 'utf8').includes('schemaName:')
        );
        // Canary: the mark must be in the build, or a table written differently passes on nothing.
        expect(chunks, 'no chunk of the build carries the route table').not.toEqual([]);

        const firstPaint = new Set(firstPaintScripts(html).map((script) => path.basename(script)));
        expect(chunks.filter((file) => firstPaint.has(file))).toEqual([]);
    });

    // A fork without the account module has no sign-in to renew, and its short list is empty.
    it.runIf(enabledModules.some(({ session }) => session))(
        'carries the routes whose 401 must not renew the sign-in',
        () => {
            /**
             * Loaded later, the list would be missing for a wrong password typed at once: a refresh
             * would start, and end the session.
             */
            expect(NO_REFRESH_ROUTES).not.toEqual([]);

            const firstPaint = firstPaintScripts(html)
                .map((script) => readFileSync(path.join(buildOutputDirectory, script), 'utf8'))
                .join('');
            expect(
                NO_REFRESH_ROUTES.filter(({ pattern }) => !firstPaint.includes(pattern.source))
            ).toEqual([]);
        }
    );

    it('carries no development panel, in a chunk of its own or inside another', () => {
        const panelSource = path.join(ROOT, 'src', 'app', 'dev', 'DevelopmentPanel.vue');
        const assets = path.join(buildOutputDirectory, 'assets');

        // Canary: the markers below must be ones the panel really has, or a rename passes on nothing.
        expect(readFileSync(panelSource, 'utf8')).toContain('dev-panel');

        const files = readdirSync(assets);
        expect(files.length).toBeGreaterThan(0);
        expect(files.filter((file) => file.startsWith('DevelopmentPanel-'))).toEqual([]);
        expect(
            files.filter((file) =>
                readFileSync(path.join(assets, file), 'utf8').includes('dev-panel')
            )
        ).toEqual([]);
    });

    it("carries no module's development block text", () => {
        const assets = path.join(buildOutputDirectory, 'assets');

        // Canary: the vitest run is a development one, so every module's block is declared here;
        // a list that came out empty would pass on nothing. The first line's text, not the title:
        // a title can be a common word ('Languages') that the app's own dictionaries also hold.
        // A line's `detail` is read too: it is development text just the same, and the function
        // is declared in the module, so its string would sit in the entry chunk if the guard slipped.
        const texts = enabledModules
            .flatMap(({ devBlocks }) => devBlocks ?? [])
            .flatMap(({ lines }) => [
                ...lines.slice(0, 1).map(({ text }) => text),
                ...lines.flatMap(({ detail }) => (detail ? [detail()] : []))
            ]);
        expect(texts.length).toBeGreaterThan(0);
        // A `detail` is read with no config loaded, so it is the module's own fallback sentence. A
        // short one ('jwt') would match unrelated code and fail for the wrong reason.
        expect(texts.filter((text) => text.length < 12)).toEqual([]);

        // Scripts only: a source map carries the original source text, folded or not.
        const built = readdirSync(assets)
            .filter((file) => file.endsWith('.js'))
            .map((file) => readFileSync(path.join(assets, file), 'utf8'));
        expect(built.length).toBeGreaterThan(0);
        expect(texts.filter((line) => built.some((code) => code.includes(line)))).toEqual([]);
    });
});
