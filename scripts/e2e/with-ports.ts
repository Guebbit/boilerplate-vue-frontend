#!/usr/bin/env tsx
/**
 * Runs a command with `.env`'s e2e ports filled into its arguments.
 *
 * `npm run` never reads `.env`, and a `package.json` script cannot do a default, so the scripts
 * that name a port (`start-server-and-test`'s URLs, `vite preview --port`) spell it
 * `{E2E_APP_PORT}` / `{E2E_BACKEND_PORT}`. This puts the number in, then runs the command as is.
 *
 * @see docs/build/run-locally.md#e2e-ports
 */
import { spawn } from 'node:child_process';
import { withPorts } from './ports';

// `.env` into `process.env`, as `run-shards.ts` does; a missing file is fine (CI passes env).
try {
    process.loadEnvFile();
} catch {
    /* no .env in this checkout */
}

const [command, ...commandArguments] = process.argv.slice(2).map((argument) => withPorts(argument));

/**
 * The command inherits the terminal and this process's signals; its exit code is this one's.
 * https://nodejs.org/api/child_process.html#child_processspawncommand-args-options
 */
const child = spawn(command, commandArguments, { stdio: 'inherit' });

for (const signal of ['SIGTERM', 'SIGINT'] as const) process.on(signal, () => child.kill(signal));

child.on('close', (code) => {
    process.exit(code ?? 1);
});
