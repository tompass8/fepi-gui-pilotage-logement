import { expect, test } from 'vitest';
import { ajouterJours, aujourdhuiConakry, ecartJours, formaterDate } from './format.js';

test('ajouter des jours à la date de début (échéances de la spec)', () => {
  expect(ajouterJours('2026-11-27', 30)).toBe('2026-12-27');
  expect(ajouterJours('2026-11-27', 92)).toBe('2027-02-27');
  expect(ajouterJours('2026-11-27', 181)).toBe('2027-05-27');
  expect(ajouterJours('2026-11-27', 365)).toBe('2027-11-27');
  expect(ajouterJours('2026-11-27', -1)).toBe('2026-11-26');
});

test('écart en jours entre deux dates', () => {
  expect(ecartJours('2026-11-27', '2026-12-18')).toBe(21);
  expect(ecartJours('2026-12-18', '2026-11-27')).toBe(-21);
});

test('affichage français', () => {
  expect(formaterDate('2026-11-27')).toBe('27 nov. 2026');
  expect(formaterDate('2027-02-27')).toBe('27 févr. 2027');
});

test("« aujourd'hui » suit Conakry, pas Paris", () => {
  // 23 h 30 UTC : encore le 18 à Conakry (UTC+0) — déjà le 19 à Paris
  expect(aujourdhuiConakry(new Date('2026-12-18T23:30:00Z'))).toBe('2026-12-18');
  expect(aujourdhuiConakry(new Date('2026-12-19T00:10:00Z'))).toBe('2026-12-19');
});
