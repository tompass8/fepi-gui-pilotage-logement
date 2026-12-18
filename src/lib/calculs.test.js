import { expect, test } from 'vitest';
import { avancementGlobal, avancementPhase, jalonsAtteints, phaseEnCours, prochainJalon } from './calculs.js';

const T = [
  { phaseId: 'a', faite: true },
  { phaseId: 'a', faite: false },
  { phaseId: 'a', faite: true },
  { phaseId: 'b', faite: false },
];

const P = [
  { id: 'demarrage', ordre: 0, debutJours: 0, finJours: 30 },
  { id: 'phase-1', ordre: 1, debutJours: 0, finJours: 92 },
  { id: 'phase-2', ordre: 2, debutJours: 92, finJours: 181 },
  { id: 'phase-3', ordre: 3, debutJours: 181, finJours: 365 },
  { id: 'phase-4', ordre: 4, debutJours: 300, finJours: 365 },
];

test('avancement par phase et global, arrondi', () => {
  expect(avancementPhase(T, 'a')).toBe(67);
  expect(avancementPhase(T, 'zzz')).toBe(0);
  expect(avancementGlobal(T)).toBe(50);
  expect(avancementGlobal([])).toBe(0);
});

test('jalons atteints', () => {
  expect(jalonsAtteints([{ statut: 'fait' }, { statut: 'en_cours' }, { statut: 'pas_commence' }])).toEqual({
    faits: 1,
    total: 3,
  });
});

test('prochain jalon : ignore les faits, plus petite échéance, retard négatif', () => {
  const J = [
    { id: 'x', statut: 'fait', echeanceJours: 30, ordre: 0 },
    { id: 'y', statut: 'en_cours', echeanceJours: 92, ordre: 1 },
    { id: 'z', statut: 'pas_commence', echeanceJours: 181, ordre: 2 },
  ];
  expect(prochainJalon(J, 21)).toEqual({ jalon: J[1], joursRestants: 71 });
  expect(prochainJalon(J, 100)).toEqual({ jalon: J[1], joursRestants: -8 });
  expect(prochainJalon([J[0]], 21)).toBe(null);
});

test('prochain jalon : à échéance égale, le premier dans la liste', () => {
  const J = [
    { id: 'b', statut: 'pas_commence', echeanceJours: 365, ordre: 6 },
    { id: 'a', statut: 'pas_commence', echeanceJours: 365, ordre: 5 },
  ];
  expect(prochainJalon(J, 300).jalon.id).toBe('a');
});

test('phase en cours (règle de la spec §8)', () => {
  const finies = [
    { phaseId: 'demarrage', faite: true },
    { phaseId: 'phase-1', faite: false },
  ];
  const ouvertes = [
    { phaseId: 'demarrage', faite: false },
    { phaseId: 'phase-1', faite: false },
  ];
  expect(phaseEnCours(P, ouvertes, 21).id).toBe('demarrage');
  expect(phaseEnCours(P, finies, 21).id).toBe('phase-1');
  expect(phaseEnCours(P, [], -5).id).toBe('demarrage');
  expect(phaseEnCours(P, [], 400).id).toBe('phase-4');
  expect(phaseEnCours(P, [{ phaseId: 'phase-3', faite: false }], 320).id).toBe('phase-3');
  expect(phaseEnCours(P, [{ phaseId: 'phase-3', faite: true }], 320).id).toBe('phase-4');
});

test('phase en cours : trou dans les dates → la prochaine qui commence', () => {
  const trou = [
    { id: 'a', ordre: 0, debutJours: 0, finJours: 10 },
    { id: 'b', ordre: 1, debutJours: 20, finJours: 30 },
  ];
  expect(phaseEnCours(trou, [], 15).id).toBe('b');
  expect(phaseEnCours([], [], 5)).toBe(null);
});
