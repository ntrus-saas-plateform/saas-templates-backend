/**
 * Okapi product page, from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-auto-service-center.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-auto-service-center/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
