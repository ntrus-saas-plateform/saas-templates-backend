/**
 * Upsert metadata.architecture for business profiles by CODE (merge).
 *
 * Usage:
 *   pnpm seed:profile-architecture
 *
 * Data: scripts/data/profile-architecture-assessment.json
 * (exported from adge-site PROFILE_ARCHITECTURE_SEEDS via architectureFromSeed)
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnvFile } from './load-env.js';
import { controlPlanePool } from './control-plane-pg.js';

loadEnvFile();

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = join(
  __dirname,
  'data',
  'profile-architecture-assessment.json',
);

type SeedMap = Record<string, Record<string, unknown>>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function main() {
  const raw = JSON.parse(readFileSync(DATA_PATH, 'utf8')) as unknown;
  if (!isRecord(raw)) {
    throw new Error('Seed JSON must be an object keyed by profile code');
  }
  const seeds = raw as SeedMap;
  const codes = Object.keys(seeds);
  console.log(
    `profile-architecture seed: ${codes.length} codes from ${DATA_PATH}`,
  );

  const pool = controlPlanePool();
  let updated = 0;
  let missing = 0;
  try {
    for (const code of codes) {
      const architecture = seeds[code];
      if (!isRecord(architecture)) {
        console.warn(`  skip ${code}: architecture payload is not an object`);
        continue;
      }
      const found = await pool.query<{
        id: string;
        metadata: Record<string, unknown>;
      }>(
        `SELECT id, metadata FROM edge_business_profile_templates WHERE code = $1`,
        [code],
      );
      if (!found.rows[0]) {
        missing += 1;
        console.warn(`  missing profile code=${code}`);
        continue;
      }
      const currentMeta = isRecord(found.rows[0].metadata)
        ? found.rows[0].metadata
        : {};
      const currentArch = isRecord(currentMeta.architecture)
        ? currentMeta.architecture
        : {};
      const nextArchitecture = { ...currentArch, ...architecture };
      // Nested merge for essentialDomains / provenance when both are objects.
      if (
        isRecord(currentArch.essentialDomains) &&
        isRecord(architecture.essentialDomains)
      ) {
        nextArchitecture.essentialDomains = {
          ...currentArch.essentialDomains,
          ...architecture.essentialDomains,
        };
      }
      if (
        isRecord(currentArch.provenance) &&
        isRecord(architecture.provenance)
      ) {
        nextArchitecture.provenance = {
          ...currentArch.provenance,
          ...architecture.provenance,
        };
      }
      if (Array.isArray(architecture.applications)) {
        nextArchitecture.applications = architecture.applications;
      }
      const nextMeta: Record<string, unknown> & {
        slug?: unknown;
        architecture: Record<string, unknown>;
      } = {
        ...currentMeta,
        architecture: nextArchitecture,
      };
      if (typeof nextMeta.slug !== 'string' || !String(nextMeta.slug).trim()) {
        nextMeta.slug = code
          .trim()
          .toLowerCase()
          .replace(/_/g, '-')
          .replace(/\s+/g, '-');
      }
      await pool.query(
        `UPDATE edge_business_profile_templates
         SET metadata = $2::jsonb,
             version = version + 1,
             updated_at = NOW()
         WHERE id = $1`,
        [found.rows[0].id, JSON.stringify(nextMeta)],
      );
      updated += 1;
      console.log(`  upserted ${code}`);
    }
    console.log(`done: updated=${updated} missing=${missing}`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
