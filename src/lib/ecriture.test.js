import { beforeEach, expect, test } from 'vitest';
import { annonceCourante, fermerAnnonce } from './annonces.js';
import { ecrire } from './ecriture.js';
import { nombreEnvoisEnAttente } from './reseau.js';

const attendre = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => fermerAnnonce());

test('échec : message clair', async () => {
  ecrire(Promise.reject(new Error('permission-denied')));
  await attendre();
  expect(annonceCourante()).toMatchObject({
    texte: "La modification n'a pas pu être enregistrée. Réessayez.",
    erreur: true,
  });
});

test('succès : aucun message, compteur revenu à 0', async () => {
  ecrire(Promise.resolve());
  await attendre();
  expect(annonceCourante()).toBe(null);
  expect(nombreEnvoisEnAttente()).toBe(0);
});
