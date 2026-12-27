/**
 * @module
 * Visual regression for this module's own screen.
 *
 * Baselines live in `__snapshots__/` beside this file, so deleting the module deletes its
 * photographs too — a central folder would keep PNGs of a screen the app no longer serves.
 *
 * Not part of `npm run complete`: run it with `npm run test:e2e:visual`, and re-record with
 * `npm run test:e2e:visual:update` only after LOOKING at the diff image. Re-recording without
 * looking is the one thing that makes this suite worthless.
 *
 * The sweep itself lives in `tests/support/e2e/visual-sweep.ts`; this file is the screen list.
 */
import { sweepVisual } from '../../../../../tests/support/e2e/visual-sweep';

sweepVisual(
    'admin',
    [
        {
            name: 'admin-dashboard',
            route: '/en/admin',
            readySelector: '#admin-page',
            /**
             * Live figures of the backend process: the clock, uptime, the request/error counters
             * and latency (KPI cards 5-10) all differ per run, and so do the sign-in counts (every
             * spec that ran before adds to them), the jobs' last runs, the outbox counts and the
             * database and in-flight rows. Status cards 1-4 stay photographed.
             */
            redact: [
                '#admin-page span.text-sm.opacity-muted',
                '#admin-page .v-card:nth-child(n+5) p[class*="text-2xl"]',
                '#admin-page [data-test=auth-events] dd',
                '#admin-page [data-test=outbox-pending] dd',
                '#admin-page [data-test=outbox-dead] dd',
                '#admin-page [data-test=database-queries] dd',
                '#admin-page [data-test=database-errors] dd',
                '#admin-page [data-test=requests-in-flight] dd'
            ],
            // No job has run on a fresh demo, so the rows may not exist.
            redactIfPresent: ['#admin-page [data-test=job-row] dd']
        }
    ],
    'admin'
);
