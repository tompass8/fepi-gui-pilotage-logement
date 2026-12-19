import { expect, test } from 'vitest';
import { etatDocument } from './etatDocument.js';

test('pas encore de réponse : chargement', () => expect(etatDocument(undefined)).toBe('chargement'));

test("absent du cache seulement : on attend le serveur, on ne dit pas qu'il n'existe plus", () =>
  expect(etatDocument({ existe: false, depuisCache: true })).toBe('chargement'));

test('absent selon le serveur : introuvable', () =>
  expect(etatDocument({ existe: false, depuisCache: false })).toBe('introuvable'));

test('présent, même depuis le cache', () => expect(etatDocument({ existe: true, depuisCache: true })).toBe('present'));

test('erreur de lecture : erreur, pas « introuvable »', () => expect(etatDocument({ erreur: true })).toBe('erreur'));
