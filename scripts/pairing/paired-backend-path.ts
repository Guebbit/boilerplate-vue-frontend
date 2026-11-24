import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parseEnv } from 'node:util';

/**
 * Default sibling-checkout location of the paired backend, relative to this repo's root.
 * Shared between `cypress.config.ts` (which passes it to `cy.exec('npm --prefix ...')` for
 * `cy.restore()`) and `scripts/pairing/check-spec-identity.ts`, so the two can never silently
 * disagree about which backend they mean.
 *
 * It is the REPOSITORY name, so that the obvious thing produces a working layout:
 *
 *     git clone git@github.com:Guebbit/boilerplate-node-backend.git   # -> ./boilerplate-node-backend
 *
 * A checkout sitting under any other name — an older directory name, a second working copy — is
 * what `BACKEND_PATH` in `.env` is for, and is why this is a default rather than a constant.
 */
export const DEFAULT_BACKEND_PATH = '../boilerplate-node-backend';

/**
 * `BACKEND_PATH` as the working directory's `.env` sets it, or undefined when there is no file.
 *
 * Read here, once for every caller, because `npm run` does not load `.env`. A CLI left to load it
 * itself can forget, and then reads a different backend than its siblings.
 *
 * `parseEnv` rather than `process.loadEnvFile()`: reading one variable merges nothing else into
 * the environment of whatever this script spawns next.
 * https://nodejs.org/api/util.html#utilparseenvcontent
 */
const backendPathFromEnvironmentFile = (): string | undefined => {
    const environmentFile = path.resolve(process.cwd(), '.env');
    // Checked rather than caught: a checkout without a `.env` is ordinary — CI has none.
    return existsSync(environmentFile)
        ? parseEnv(readFileSync(environmentFile, 'utf8')).BACKEND_PATH
        : undefined;
};

/**
 * Resolves the backend checkout used by the live e2e profile, always absolute. The first
 * non-empty value wins:
 *
 * 1. `BACKEND_PATH` in the real environment — a one-off run, or CI;
 * 2. `BACKEND_PATH` in `.env` — a lane pointing at its own paired worktree;
 * 3. {@link DEFAULT_BACKEND_PATH}.
 *
 * An EMPTY value counts as unset, which `??` alone would not do. `.env-example` declares
 * `BACKEND_PATH =` with no value, and every `.env` copied from it therefore defines the variable
 * as `''`; resolved with `??` that becomes `path.resolve(cwd, '')` — this repo's own root, which
 * exists, so the sibling check would compare the frontend against itself and report the backend's
 * files as missing rather than saying it could not find the backend.
 *
 * @returns the absolute path of the backend checkout, whether or not anything is there
 */
export const resolveBackendPath = (): string =>
    path.resolve(
        process.cwd(),
        process.env.BACKEND_PATH?.trim() ||
            backendPathFromEnvironmentFile()?.trim() ||
            DEFAULT_BACKEND_PATH
    );

/**
 * Where the live profile's reset writes its description of what it seeded, and where
 * `cy.scenario()` reads it back.
 *
 * A file, because the reset runs as a shell command (`cy.exec`) and a command can only hand back
 * a file. It holds the same JSON `GET /__test/scenario` serves: the scenario name, the seed
 * logins, and a row id per guarantee name. The Node backend's live entry gets it by `curl`, the
 * antibot entry and the PHP twin by `--describe-to=<file>`. Under `reports/`, which is already
 * `.gitignore`d.
 */
export const LIVE_SCENARIO_FILE = path.resolve('reports/e2e/scenario.json');

/**
 * The command `cy.restore()` runs to put the live backend's database back to its seed state,
 * or `undefined` when `LIVE_RESET_COMMAND` is unset — in which case the live profile simply does
 * not reset between specs, rather than shelling into a guess.
 *
 * A command rather than a script name, because the two paired backends do not offer the reset
 * through the same runner: the TypeScript one is an npm script, and the PHP one refuses to put
 * anything that touches the database into its `package.json` at all (see that repo's
 * docs on why it keeps Node) — there it is `composer host -- db:seed:reset`. Both
 * spellings live in `.env-example`, which is where the choice belongs; nothing is hardcoded here,
 * so a checkout that never set the variable cannot silently run one backend's reset against the
 * other's.
 *
 * `{backend}` is substituted with the resolved absolute backend path, so the value does not have
 * to repeat what `BACKEND_PATH` already says. `{describeTo}` is substituted with
 * {@link LIVE_SCENARIO_FILE} — the reset is also where a live backend gets a chance to say what
 * it seeded, since a live deployment never mounts `/__test/scenario`. An EMPTY value counts as
 * unset, for the same reason `BACKEND_PATH` does: every `.env` copied from `.env-example`
 * defines it.
 */
export const resolveLiveResetCommand = (): string | undefined => {
    const command = process.env.LIVE_RESET_COMMAND?.trim();
    return command
        ? command
              .replaceAll('{backend}', () => resolveBackendPath())
              .replaceAll('{describeTo}', () => LIVE_SCENARIO_FILE)
        : undefined;
};

/**
 * The command `npm run backend:demo` runs to boot the paired backend's demo profile, or
 * `undefined` when `BACKEND_DEMO_COMMAND` is unset — in which case nothing is booted, and a
 * backend already listening is what the suite talks to.
 *
 * Parameterised for the reason `LIVE_RESET_COMMAND` above is: the two paired backends do not
 * expose the demo profile through the same runner. The TypeScript one is an npm script, and the
 * PHP one keeps database-shaped commands out of `package.json` entirely — there it is
 * `composer demo`, which `npm --prefix` cannot reach. Both spellings live in `.env-example`.
 *
 * `{backend}` is substituted with the resolved absolute backend path. An EMPTY
 * `BACKEND_DEMO_COMMAND` counts as unset, for the same reason `BACKEND_PATH` does.
 *
 * Split on whitespace rather than run through a shell: the backend is spawned with `stdio:
 * 'inherit'` (or piped, per caller) and killed by signal when the test runner ends, and an
 * intervening shell would take the signal instead of the server it wrapped.
 */
export const resolveBackendDemoCommand = (): readonly string[] | undefined => {
    const command = process.env.BACKEND_DEMO_COMMAND?.trim();
    return command
        ? command.replaceAll('{backend}', () => resolveBackendPath()).split(/\s+/)
        : undefined;
};

/**
 * How many demo backends the pairing can run at once, or `undefined` when there is no ceiling.
 *
 * A backend that provisions its demo databases AHEAD of time has a finite number of them, and
 * asking for one more fails deep inside that backend's connection layer with nothing naming the
 * real cause. The ceiling is the paired repo's fact, not this one's, so it arrives the way
 * `BACKEND_DEMO_COMMAND` does — through `.env`, declared in `.env-example`. Nothing here knows
 * WHICH backend is on the other end, and that is the point: sniffing the runner out of the demo
 * command would put one pairing's provisioning rules in the other's source.
 *
 * Unset means unbounded, which is right for a backend whose isolation is per-process rather than
 * provisioned. A value that is not a positive integer is treated as unset rather than as zero —
 * a typo should not silently forbid every shard.
 */
export const resolveBackendDemoShardLimit = (): number | undefined => {
    const limit = Number(process.env.BACKEND_DEMO_SHARD_LIMIT?.trim());
    return Number.isInteger(limit) && limit > 0 ? limit : undefined;
};
