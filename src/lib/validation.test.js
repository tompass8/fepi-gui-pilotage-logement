import { expect, test } from 'vitest';
import { validerDate, validerJalon, validerPhase, validerTache } from './validation.js';

test('tâche', () => {
  expect(validerTache({ libelle: '  ' })).toBe('Écrivez le nom de la tâche.');
  expect(validerTache({ libelle: 'x'.repeat(201) })).toBe('Le nom de la tâche est trop long (200 caractères au plus).');
  expect(validerTache({ libelle: 'Relancer les membres' })).toBe(null);
});

test('jalon', () => {
  expect(validerJalon({ libelle: '', statut: 'fait', echeance: '2027-02-27' })).toBe('Écrivez le nom du jalon.');
  expect(validerJalon({ libelle: 'Inventaire', statut: 'fait', echeance: '' })).toBe("Choisissez la date d'échéance.");
  expect(validerJalon({ libelle: 'Inventaire', statut: 'fait', echeance: '2027-02-27' })).toBe(null);
});

test('phase', () => {
  expect(validerPhase({ nom: 'Phase 1', livrable: '', debut: '2027-02-27', fin: '2026-11-27' })).toBe(
    'La date de fin doit être après la date de début.',
  );
  expect(validerPhase({ nom: '', livrable: '', debut: '2026-11-27', fin: '2027-02-27' })).toBe('Écrivez le nom de la phase.');
  expect(validerPhase({ nom: 'Phase 1', livrable: 'x'.repeat(301), debut: '2026-11-27', fin: '2027-02-27' })).toBe(
    'Le livrable est trop long (300 caractères au plus).',
  );
  expect(validerPhase({ nom: 'Phase 1', livrable: '', debut: '2026-11-27', fin: '2026-11-27' })).toBe(null);
});

test('date', () => {
  expect(validerDate('')).toBe('Choisissez une date.');
  expect(validerDate('2026-02-30')).toBe("Cette date n'existe pas.");
  expect(validerDate('2026-12-01')).toBe(null);
});
