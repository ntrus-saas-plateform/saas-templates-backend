/**
 * Okapi product page, from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-vehicle-dealership.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-vehicle-dealership/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
