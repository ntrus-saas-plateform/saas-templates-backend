/**
 * Okapi product page, from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-printing-packaging.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-printing-packaging/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
