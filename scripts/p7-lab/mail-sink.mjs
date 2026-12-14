/**
 * P7 lab mailbox: accepts the mail Keycloak sends and writes it under scripts/.tmp/mail
 * (git-ignored). Nothing is relayed. The files hold one-time account links: lab use only.
 */
import { createServer } from 'node:net';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', '.tmp', 'mail');
const port = Number(process.env.P7_LAB_SMTP_PORT ?? 2525);
mkdirSync(dir, { recursive: true });

createServer((socket) => {
  let buffer = '', inData = false, to = [];
  const reply = (line) => socket.write(`${line}\r\n`);
  socket.setEncoding('utf8');
  socket.on('error', () => socket.destroy());
  reply('220 okapi-lab mail sink');
  socket.on('data', (chunk) => {
    buffer += chunk;
    for (;;) {
      if (inData) {
        const end = buffer.indexOf('\r\n.\r\n');
        if (end < 0) return;
        const file = `${Date.now()}.eml`;
        writeFileSync(join(dir, file), buffer.slice(0, end));
        console.log(`${file} → ${to.join(', ')}`);
        buffer = buffer.slice(end + 5);
        inData = false; to = [];
        reply('250 stored');
        continue;
      }
      const eol = buffer.indexOf('\r\n');
      if (eol < 0) return;
      const line = buffer.slice(0, eol);
      buffer = buffer.slice(eol + 2);
      const verb = line.slice(0, 4).toUpperCase();
      if (verb === 'EHLO' || verb === 'HELO') reply('250 okapi-lab');
      else if (verb === 'DATA') { inData = true; reply('354 go ahead'); }
      else if (verb === 'QUIT') { reply('221 bye'); socket.end(); return; }
      else {
        if (verb === 'RCPT') to.push(line.slice(8).trim());
        reply('250 ok');
      }
    }
  });
}).listen(port, '127.0.0.1', () => console.log(`mail sink on ${port}, files in ${dir}`));
