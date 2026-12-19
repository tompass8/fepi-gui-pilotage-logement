import { expect, test } from 'vitest';
import { formaterNombre } from '../src/lib/format.js';
import { erreursProgramme } from '../src/lib/validation.js';
import { EXEMPLES_PROGRAMMES } from './exemples-programmes.js';

// Valeurs telles qu'un formulaire les donnerait (texte).
const enFormulaire = (p) => ({
  ...p,
  nbLogements: String(p.nbLogements),
  prixMin: p.prixMin == null ? '' : formaterNombre(p.prixMin),
  prixMax: p.prixMax == null ? '' : formaterNombre(p.prixMax),
  dateLivraison: p.dateLivraison ?? '',
});

test('6 exemples clairement marqués', () => {
  expect(EXEMPLES_PROGRAMMES).toHaveLength(6);
  expect(EXEMPLES_PROGRAMMES.every((p) => p.exemple === true && p.membre.startsWith('[Exemple] '))).toBe(true);
});

test('tous les types et avancements représentés, et un programme sans prix', () => {
  expect(new Set(EXEMPLES_PROGRAMMES.map((p) => p.type)).size).toBe(4);
  expect(new Set(EXEMPLES_PROGRAMMES.map((p) => p.avancement)).size).toBe(4);
  expect(EXEMPLES_PROGRAMMES.some((p) => p.prixMin == null && p.prixMax == null)).toBe(true);
});

test('chaque exemple passerait le formulaire', () => {
  for (const p of EXEMPLES_PROGRAMMES) expect(erreursProgramme(enFormulaire(p))).toEqual({});
});
