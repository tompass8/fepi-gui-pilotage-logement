import { createServer } from 'node:http';
import { expect, test } from 'vitest';
import { emulateurJoignable } from './admin.js';

test("rien n'écoute : injoignable (sans attendre indéfiniment)", async () => {
  await expect(emulateurJoignable('127.0.0.1:1')).resolves.toBe(false);
});

test('un serveur écoute : joignable', async () => {
  const serveur = createServer((_req, res) => res.end('ok'));
  await new Promise((r) => serveur.listen(0, '127.0.0.1', r));
  const { port } = serveur.address();
  await expect(emulateurJoignable(`127.0.0.1:${port}`)).resolves.toBe(true);
  serveur.close();
});
