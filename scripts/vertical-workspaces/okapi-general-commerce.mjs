/**
 * Okapi General Commerce (vertical GENERAL_COMMERCE), from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-general-commerce.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-general-commerce/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
