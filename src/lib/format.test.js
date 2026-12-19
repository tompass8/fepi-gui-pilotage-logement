import { expect, test } from 'vitest';
import { ajouterJours, aujourdhuiConakry, ecartJours, formaterDate, formaterGNF, lireMontant } from './format.js';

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

test("« aujourd'hui » ne dépend pas de la mise en forme du navigateur", async () => {
  // Chrome 110 a brièvement affiché en-CA en « 12/18/2026 » : on ne doit pas s'y fier.
  const { vi } = await import('vitest');
  const espion = vi.spyOn(Intl.DateTimeFormat.prototype, 'format', 'get').mockReturnValue(() => '12/18/2026');
  try {
    expect(aujourdhuiConakry(new Date('2026-12-18T10:00:00Z'))).toBe('2026-12-18');
  } finally {
    espion.mockRestore();
  }
});

// L'espace de Intl est insécable : on la normalise pour comparer.
const n = (t) => t.replace(/\s/g, ' ');

test('montants en francs guinéens', () => {
  expect(n(formaterGNF(1500000))).toBe('1 500 000 GNF');
  expect(n(formaterGNF(0))).toBe('0 GNF');
});

test('lecture des montants saisis', () => {
  expect(lireMontant('')).toBe(null);
  expect(lireMontant('1500000')).toBe(1500000);
  expect(lireMontant('1 500 000')).toBe(1500000);
  expect(lireMontant('1.500.000')).toBe(1500000);
  expect(lireMontant(' 1 500 000 GNF ')).toBe(1500000);
  expect(lireMontant('1 500 000')).toBe(1500000); // espace insécable copiée d'un affichage
  expect(lireMontant('1,5 million')).toBeNaN();
  expect(lireMontant('-5')).toBeNaN();
});

test('un point qui ne sépare pas des milliers est refusé (2.5 ne devient pas 25 GNF)', () => {
  expect(lireMontant('2.5')).toBeNaN();
  expect(lireMontant('1.50.000')).toBeNaN();
  expect(lireMontant('1500.000')).toBeNaN();
  expect(lireMontant('12.500.000')).toBe(12500000);
});

test("l'abréviation FG est acceptée comme GNF", () => {
  expect(lireMontant('1.500.000 FG')).toBe(1500000);
  expect(lireMontant('750 000 fg')).toBe(750000);
});
