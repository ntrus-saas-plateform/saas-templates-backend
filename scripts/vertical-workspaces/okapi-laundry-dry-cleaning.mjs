/**
 * Okapi product page, from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-laundry-dry-cleaning.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-laundry-dry-cleaning/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
