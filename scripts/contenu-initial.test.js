import { expect, test } from 'vitest';
import { DATE_DEBUT, JALONS, PHASES, TACHES } from './contenu-initial.js';

test('date de début : élection au Bureau exécutif', () => expect(DATE_DEBUT).toBe('2026-11-27'));

test('5 phases avec les périodes de la spec', () => {
  expect(PHASES.map((p) => [p.id, p.debutJours, p.finJours])).toEqual([
    ['demarrage', 0, 30],
    ['phase-1', 0, 92],
    ['phase-2', 92, 181],
    ['phase-3', 181, 365],
    ['phase-4', 300, 365],
  ]);
});

test('21 tâches et 7 jalons aux bonnes échéances', () => {
  expect(TACHES).toHaveLength(21);
  expect(JALONS.map((j) => j.echeanceJours)).toEqual([30, 92, 181, 300, 330, 365, 365]);
});

test('chaque tâche et jalon appartient à une phase et a un libellé valide', () => {
  const ids = new Set(PHASES.map((p) => p.id));
  expect([...TACHES, ...JALONS].every((x) => ids.has(x.phaseId))).toBe(true);
  expect([...TACHES, ...JALONS].every((x) => x.libelle.length > 0 && x.libelle.length <= 200)).toBe(true);
});
