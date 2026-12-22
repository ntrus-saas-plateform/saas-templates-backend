/**
 * Okapi Pharmacy (vertical PHARMACY), from its product file. See dossier.mjs for the options.
 *
 *   node scripts/vertical-workspaces/okapi-pharmacy.mjs [--check | --export <file>] [--preview]
 */
import * as content from './okapi-pharmacy/content.mjs';
import { runDossier } from './dossier.mjs';

await runDossier(content);
