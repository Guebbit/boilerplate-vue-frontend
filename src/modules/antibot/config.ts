/**
 * @module
 * The human-check provider the deployment runs, read from the public config. Lives here, not in
 * `infrastructure/http/antibot.ts`: the only readers are this module's widget and its storage note.
 */
import { loadConfig } from '@/infrastructure/config.ts';

/**
 * Which provider is active, and what `HumanCheck.vue` needs to render its widget: the `antibot`
 * member of the public config, shared with every other reader. Rejects when the config could not
 * be read.
 */
export const fetchAntibotConfig = () =>
    loadConfig().then((config) => {
        if (!config) throw new Error('The public config could not be read');
        return config.antibot;
    });
