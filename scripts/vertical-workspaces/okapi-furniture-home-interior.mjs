/**
 * Okapi product page, from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-furniture-home-interior.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-furniture-home-interior/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
