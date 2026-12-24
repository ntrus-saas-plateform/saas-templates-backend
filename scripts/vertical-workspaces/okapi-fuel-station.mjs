/**
 * Okapi product page, from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-fuel-station.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-fuel-station/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
