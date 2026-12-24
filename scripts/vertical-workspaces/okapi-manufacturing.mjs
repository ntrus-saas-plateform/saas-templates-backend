/**
 * Okapi product page, from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-manufacturing.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-manufacturing/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
