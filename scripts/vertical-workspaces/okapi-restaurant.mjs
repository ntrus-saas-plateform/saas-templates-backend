/**
 * Okapi Restaurant (vertical RESTAURANT), from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-restaurant.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-restaurant/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
