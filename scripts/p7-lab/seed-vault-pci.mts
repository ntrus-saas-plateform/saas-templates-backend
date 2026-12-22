import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const env = (p: string) => Object.fromEntries(readFileSync(p,'utf8').split(/\r?\n/).filter(l=>/^[A-Z_0-9]+=/.test(l)).map(l=>[l.slice(0,l.indexOf('=')), l.slice(l.indexOf('=')+1).replace(/^"|"$/g,'')]));
const bb = env('E:/whatif/edge-business-backend/.env');
const token = bb.EDGE_CONTROL_LAB_TOKEN;
if (!token) throw new Error('BB lab token missing');
const hmac = randomBytes(32).toString('hex');
const write = async (path: string, data: unknown) => {
  const r = await fetch(`http://127.0.0.1:8200/v1/secret/data/${path}`, { method:'POST', headers:{'X-Vault-Token':'root','Content-Type':'application/json'}, body: JSON.stringify({data}) });
  if (!r.ok) throw new Error(`vault ${r.status}`);
};
// Edge side (console) — credential_ref "pci-okapi-retail-bb"
await write('okapi-edge/p7/vertical-control/pci-okapi-retail-bb', { authProfile: 'HMAC_SIGNED', accessToken: token, hmacSecret: hmac });
// BB side runtime secret (read at BB start, never in a file)
await write('okapi-bb/vertical-control', { hmacSecret: hmac });
console.log('vault seeded (values not printed)');
