/**
 * Okapi Restaurant & Bar (vertical RESTAURANT_BAR), from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-restaurant-bar.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-restaurant-bar/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
