import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { annonceCourante, annoncer, fermerAnnonce } from './annonces.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  fermerAnnonce();
  vi.useRealTimers();
});

test('une nouvelle annonce remplace la précédente', () => {
  annoncer('Tâche cochée');
  expect(annonceCourante().texte).toBe('Tâche cochée');
  annoncer('Jalon modifié');
  expect(annonceCourante().texte).toBe('Jalon modifié');
});

test("l'annonce disparaît après 5 secondes", () => {
  annoncer('Tâche cochée');
  vi.advanceTimersByTime(4999);
  expect(annonceCourante()).not.toBe(null);
  vi.advanceTimersByTime(1);
  expect(annonceCourante()).toBe(null);
});

test("le minuteur d'une ancienne annonce n'efface pas la nouvelle", () => {
  annoncer('A');
  vi.advanceTimersByTime(3000);
  annoncer('B');
  vi.advanceTimersByTime(2500);
  expect(annonceCourante().texte).toBe('B');
});

test('fermer tout de suite', () => {
  annoncer('C');
  fermerAnnonce();
  expect(annonceCourante()).toBe(null);
});

test("l'action « Annuler » est gardée", () => {
  const faire = () => {};
  annoncer('Tâche cochée', { action: { libelle: 'Annuler', faire } });
  expect(annonceCourante().action).toEqual({ libelle: 'Annuler', faire });
});

test("un message d'erreur reste affiché jusqu'à ce qu'on le ferme", () => {
  annoncer('La modification n\'a pas pu être enregistrée. Réessayez.', { erreur: true });
  vi.advanceTimersByTime(60000);
  expect(annonceCourante()?.erreur).toBe(true);
  fermerAnnonce();
  expect(annonceCourante()).toBe(null);
});
