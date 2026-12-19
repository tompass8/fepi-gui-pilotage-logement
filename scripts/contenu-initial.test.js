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

test('les 30 premiers jours de sa feuille de route', () => {
  expect(TACHES.filter((t) => t.phaseId === 'demarrage').map((t) => t.libelle)).toEqual([
    'Caler les attentes avec le Président et valider la feuille de route',
    'Réunir les VP Financement, Promotion immobilière et Foncier',
    'Former une commission Logement de 4 à 6 membres volontaires',
    'Envoyer la fiche de recensement à tous les membres',
    "Demander un premier rendez-vous au ministère de l'Habitat",
  ]);
});

test('25 tâches et les 6 jalons « à suivre au Bureau »', () => {
  expect(TACHES).toHaveLength(25);
  expect(JALONS.map((j) => [j.phaseId, j.libelle, j.echeanceJours])).toEqual([
    ['demarrage', 'Équipe en place et feuille de route validée', 30],
    ['phase-1', 'Inventaire des programmes présenté au Bureau', 92],
    ['phase-2', "État des lieux de l'offre et de la demande publié", 181],
    ['phase-3', "Dossiers de programmes présentés à l'État et aux bailleurs", 365],
    ['phase-4', 'Au moins 1 partenariat employeur ou bancaire signé', 365],
    ['phase-4', "Bilan de la mission intégré au rapport annuel de l'AG", 365],
  ]);
});

test('chaque tâche et jalon appartient à une phase et a un libellé valide', () => {
  const ids = new Set(PHASES.map((p) => p.id));
  expect([...TACHES, ...JALONS].every((x) => ids.has(x.phaseId))).toBe(true);
  expect([...TACHES, ...JALONS].every((x) => x.libelle.length > 0 && x.libelle.length <= 200)).toBe(true);
});
