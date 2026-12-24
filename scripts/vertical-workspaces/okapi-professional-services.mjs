/**
 * Okapi product page, from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-professional-services.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-professional-services/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
