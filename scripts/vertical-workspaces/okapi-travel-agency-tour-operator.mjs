/**
 * Okapi product page, from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-travel-agency-tour-operator.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-travel-agency-tour-operator/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
