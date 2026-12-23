/**
 * Okapi product page, from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-hardware-building-supplies.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-hardware-building-supplies/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
