import { expect, test } from 'vitest';
import { etatSession } from './etatSession.js';

const U = { uid: 'halimatou' };

test('auth pas encore connue', () => expect(etatSession({ utilisateur: undefined })).toBe('chargement'));

test('déconnectée', () => expect(etatSession({ utilisateur: null })).toBe('deconnectee'));

test('profil pas encore reçu', () => expect(etatSession({ utilisateur: U, profil: undefined })).toBe('chargement'));

test('profil absent du cache seulement : on attend le réseau', () =>
  expect(etatSession({ utilisateur: U, profil: { existe: false, depuisCache: true } })).toBe('chargement'));

test("profil absent côté serveur : pas d'accès", () =>
  expect(etatSession({ utilisateur: U, profil: { existe: false, depuisCache: false } })).toBe('sans_acces'));

test('hors ligne avec profil en cache : connectée', () =>
  expect(
    etatSession({ utilisateur: U, profil: { existe: true, depuisCache: true, nom: 'Halimatou', role: 'editrice' } }),
  ).toBe('connectee'));
