/**
 * Okapi product page, from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-construction-projects.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-construction-projects/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
