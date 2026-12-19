import { expect, test } from 'vitest';
import { erreursProgramme, validerDate, validerJalon, validerPhase, validerTache } from './validation.js';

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

const OK = {
  membre: 'Bâtir Guinée',
  nom: 'Cité Espoir',
  ville: 'Kindia',
  quartier: '',
  type: 'economique',
  nbLogements: '120',
  prixMin: '150 000 000',
  prixMax: '300 000 000',
  avancement: 'en_construction',
  financement: '',
  dateLivraison: '2027-06-30',
  accesFemmes: true,
  accesJeunes: false,
  accesDiaspora: false,
  contact: '',
  remarques: '',
};

test('programme valide : aucune erreur', () => {
  expect(erreursProgramme(OK)).toEqual({});
  expect(erreursProgramme({ ...OK, dateLivraison: '', prixMin: '', prixMax: '' })).toEqual({});
});

test('programme : champs obligatoires', () => {
  expect(erreursProgramme({ ...OK, membre: ' ' }).membre).toBe("Écrivez le nom de l'entreprise membre.");
  expect(erreursProgramme({ ...OK, nom: '' }).nom).toBe('Écrivez le nom du programme.');
  expect(erreursProgramme({ ...OK, ville: '' }).ville).toBe('Écrivez la ville.');
  expect(erreursProgramme({ ...OK, type: '' }).type).toBe('Choisissez le type de logements.');
  expect(erreursProgramme({ ...OK, avancement: '' }).avancement).toBe("Choisissez l'avancement.");
  expect(erreursProgramme({ ...OK, nbLogements: '' }).nbLogements).toBe('Indiquez le nombre de logements.');
});

test('programme : nombres et montants', () => {
  expect(erreursProgramme({ ...OK, nbLogements: '12,5' }).nbLogements).toBe(
    'Le nombre de logements doit être un nombre entier, au moins 1.',
  );
  expect(erreursProgramme({ ...OK, nbLogements: '0' }).nbLogements).toBe(
    'Le nombre de logements doit être un nombre entier, au moins 1.',
  );
  expect(erreursProgramme({ ...OK, prixMin: '1,5 million' }).prixMin).toBe(
    'Écrivez le montant en chiffres, par exemple 1 500 000.',
  );
  expect(erreursProgramme({ ...OK, prixMin: '300 000 000', prixMax: '150 000 000' }).prixMax).toBe(
    'Le prix maximum doit être supérieur ou égal au prix minimum.',
  );
});

test('programme : date et longueurs', () => {
  expect(erreursProgramme({ ...OK, dateLivraison: '2027-02-30' }).dateLivraison).toBe("Cette date n'existe pas.");
  expect(erreursProgramme({ ...OK, remarques: 'x'.repeat(2001) }).remarques).toBe(
    'Les remarques sont trop longues (2000 caractères au plus).',
  );
});
