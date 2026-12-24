/**
 * Okapi product page, from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-event-venue-management.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-event-venue-management/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
