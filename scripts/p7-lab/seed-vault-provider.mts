import { readFileSync } from 'node:fs';
const env = Object.fromEntries(readFileSync('E:/whatif/edge-business-backend/.env','utf8').split(/\r?\n/).filter(l=>/^[A-Z_0-9]+=/.test(l)).map(l=>[l.slice(0,l.indexOf('=')), l.slice(l.indexOf('=')+1).replace(/^"|"$/g,'')]));
const u = new URL(env.DATABASE_URL); u.pathname = '/postgres';
const r = await fetch('http://127.0.0.1:8200/v1/secret/data/okapi-edge/p7/providers/local-managed', { method:'POST', headers:{'X-Vault-Token':'root','Content-Type':'application/json'}, body: JSON.stringify({ data: { postgresql: u.toString() } }) });
console.log('vault provider admin stored', r.status);
