/**
 * Okapi product page, from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-fitness-gym-club.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-fitness-gym-club/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
