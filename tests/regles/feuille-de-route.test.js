import { afterAll, beforeAll, beforeEach, test } from 'vitest';
import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { preparerEnvironnement, remettreAZero } from './outils.js';

let env;
let editrice;
let lecteur;
let anonyme;
const T = serverTimestamp();

beforeAll(async () => {
  env = await preparerEnvironnement();
});

afterAll(() => env.cleanup());

beforeEach(async () => {
  await remettreAZero(env, {
    'parametres/mission': { dateDebut: '2026-11-27' },
    'phases/phase-1': { ordre: 1, nom: 'Phase 1', livrable: 'L', debutJours: 0, finJours: 92 },
    'taches/t1': { phaseId: 'phase-1', libelle: 'Tâche', faite: false, echeanceJours: null, ordre: 0, faiteLe: null },
    'jalons/j1': { phaseId: 'phase-1', libelle: 'Jalon', statut: 'pas_commence', echeanceJours: 92, ordre: 0 },
  });
  editrice = env.authenticatedContext('halimatou').firestore();
  lecteur = env.authenticatedContext('lecteur').firestore();
  anonyme = env.unauthenticatedContext().firestore();
});

const nouvelleTache = (champs = {}) => ({
  phaseId: 'phase-1',
  libelle: 'Nouvelle',
  faite: false,
  echeanceJours: 40,
  ordre: 1,
  faiteLe: null,
  creeLe: T,
  modifieLe: T,
  ...champs,
});

test('anonyme ne lit pas la feuille de route', () => assertFails(getDoc(doc(anonyme, 'taches/t1'))));

test('le lecteur lit tout', async () => {
  for (const c of ['parametres/mission', 'phases/phase-1', 'taches/t1', 'jalons/j1']) {
    await assertSucceeds(getDoc(doc(lecteur, c)));
  }
});

test('le lecteur ne coche rien', () =>
  assertFails(updateDoc(doc(lecteur, 'taches/t1'), { faite: true, faiteLe: '2026-12-18', modifieLe: T })));

test("l'éditrice coche une tâche", () =>
  assertSucceeds(updateDoc(doc(editrice, 'taches/t1'), { faite: true, faiteLe: '2026-12-18', modifieLe: T })));

test("l'éditrice ajoute une tâche valide", () => assertSucceeds(setDoc(doc(editrice, 'taches/t2'), nouvelleTache())));

test('tâche au libellé vide refusée', () =>
  assertFails(setDoc(doc(editrice, 'taches/t3'), nouvelleTache({ libelle: '' }))));

test('tâche avec champ inconnu refusée', () =>
  assertFails(updateDoc(doc(editrice, 'taches/t1'), { pirate: 1, modifieLe: T })));

test('tâche rattachée à une phase inexistante refusée', () =>
  assertFails(setDoc(doc(editrice, 'taches/t4'), nouvelleTache({ phaseId: 'nulle-part' }))));

test("l'éditrice supprime une tâche", () => assertSucceeds(deleteDoc(doc(editrice, 'taches/t1'))));

test('jalon au statut inconnu refusé', () =>
  assertFails(updateDoc(doc(editrice, 'jalons/j1'), { statut: 'termine', modifieLe: T })));

test('jalon passé à « fait »', () =>
  assertSucceeds(updateDoc(doc(editrice, 'jalons/j1'), { statut: 'fait', modifieLe: T })));

test('échéance de jalon non entière refusée', () =>
  assertFails(updateDoc(doc(editrice, 'jalons/j1'), { echeanceJours: 'demain', modifieLe: T })));

test('phase renommée', () =>
  assertSucceeds(updateDoc(doc(editrice, 'phases/phase-1'), { nom: 'Faire connaissance', modifieLe: T })));

test('phase finissant avant de commencer refusée', () =>
  assertFails(updateDoc(doc(editrice, 'phases/phase-1'), { debutJours: 50, finJours: 10, modifieLe: T })));

test('phase : ordre non modifiable', () =>
  assertFails(updateDoc(doc(editrice, 'phases/phase-1'), { ordre: 9, modifieLe: T })));

test('aucune phase créée ni supprimée', async () => {
  await assertFails(
    setDoc(doc(editrice, 'phases/phase-9'), { ordre: 9, nom: 'X', livrable: '', debutJours: 0, finJours: 1 }),
  );
  await assertFails(deleteDoc(doc(editrice, 'phases/phase-1')));
});

test('date de début valide acceptée', () =>
  assertSucceeds(updateDoc(doc(editrice, 'parametres/mission'), { dateDebut: '2026-12-01', modifieLe: T })));

test('date de début mal formée refusée', () =>
  assertFails(updateDoc(doc(editrice, 'parametres/mission'), { dateDebut: '1er décembre', modifieLe: T })));

test("modifieLe doit être l'heure du serveur", () =>
  assertFails(updateDoc(doc(editrice, 'jalons/j1'), { statut: 'fait', modifieLe: new Date('2020-01-01') })));
