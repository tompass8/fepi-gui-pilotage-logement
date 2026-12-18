import { expect, test } from 'vitest';
import { etatBandeau, nombreEnvoisEnAttente, suivreEcriture } from './reseau.js';

test('hors ligne prime, avec ou sans envois en attente', () => {
  expect(etatBandeau({ enLigne: false, envoisEnAttente: 0 })).toBe('hors_ligne');
  expect(etatBandeau({ enLigne: false, envoisEnAttente: 3 })).toBe('hors_ligne');
});

test('en ligne avec envois en attente', () => {
  expect(etatBandeau({ enLigne: true, envoisEnAttente: 2 })).toBe('envoi');
});

test('en ligne, tout envoyé : pas de bandeau', () => {
  expect(etatBandeau({ enLigne: true, envoisEnAttente: 0 })).toBe(null);
});

test("suivreEcriture compte puis décompte, même en cas d'échec", async () => {
  let finir;
  const p = new Promise((r) => (finir = r));
  suivreEcriture(p);
  expect(nombreEnvoisEnAttente()).toBe(1);
  finir();
  await p;
  await Promise.resolve();
  expect(nombreEnvoisEnAttente()).toBe(0);
  await suivreEcriture(Promise.reject(new Error('x'))).catch(() => {});
  expect(nombreEnvoisEnAttente()).toBe(0);
});
