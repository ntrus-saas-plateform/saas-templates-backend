/**
 * Okapi product page, from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-equipment-rental.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-equipment-rental/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
