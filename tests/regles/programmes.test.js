import { afterAll, beforeAll, beforeEach, test } from 'vitest';
import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { preparerEnvironnement, remettreAZero } from './outils.js';

let env;
let editrice;
let lecteur;
let anonyme;
const T = serverTimestamp();

const VALIDE = {
  membre: 'Bâtir Guinée',
  nom: 'Cité Espoir',
  ville: 'Kindia',
  quartier: '',
  type: 'economique',
  nbLogements: 120,
  prixMin: 150000000,
  prixMax: 300000000,
  avancement: 'en_construction',
  financement: '',
  dateLivraison: '2027-06-30',
  accesFemmes: true,
  accesJeunes: true,
  accesDiaspora: false,
  contact: '',
  remarques: '',
};

const sansHorodatage = { ...VALIDE, exemple: true };
const nouveau = (champs = {}) => ({ ...VALIDE, creeLe: T, modifieLe: T, ...champs });

beforeAll(async () => {
  env = await preparerEnvironnement();
});

afterAll(() => env.cleanup());

beforeEach(async () => {
  await remettreAZero(env, { 'programmes/p1': sansHorodatage });
  editrice = env.authenticatedContext('halimatou').firestore();
  lecteur = env.authenticatedContext('lecteur').firestore();
  anonyme = env.unauthenticatedContext().firestore();
});

test('le lecteur lit un programme', () => assertSucceeds(getDoc(doc(lecteur, 'programmes/p1'))));

test('anonyme ne lit rien', () => assertFails(getDoc(doc(anonyme, 'programmes/p1'))));

test('le lecteur ne crée rien', () => assertFails(setDoc(doc(lecteur, 'programmes/p2'), nouveau())));

test("l'éditrice crée un programme valide", () => assertSucceeds(setDoc(doc(editrice, 'programmes/p2'), nouveau())));

test('prix et date de livraison vides acceptés', () =>
  assertSucceeds(
    setDoc(doc(editrice, 'programmes/p2'), nouveau({ prixMin: null, prixMax: null, dateLivraison: null })),
  ));

const refus = {
  'zéro logement': { nbLogements: 0 },
  'logements non entiers': { nbLogements: 2.5 },
  'type inconnu': { type: 'luxe' },
  'avancement inconnu': { avancement: 'fini' },
  'prix minimum au-dessus du maximum': { prixMin: 300000000, prixMax: 150000000 },
  'prix négatif': { prixMin: -1 },
  'membre vide': { membre: '' },
  'champ inconnu': { pirate: 1 },
  'date mal formée': { dateLivraison: '30/06/2027' },
  'remarques trop longues': { remarques: 'x'.repeat(2001) },
  'exemple non booléen': { exemple: 'oui' },
};
for (const [cas, champs] of Object.entries(refus)) {
  test(`refusé : ${cas}`, () => assertFails(setDoc(doc(editrice, 'programmes/p3'), nouveau(champs))));
}

test("modifier un exemple en gardant sa marque d'exemple", () =>
  assertSucceeds(updateDoc(doc(editrice, 'programmes/p1'), { nbLogements: 130, modifieLe: T })));

test("l'éditrice supprime", () => assertSucceeds(deleteDoc(doc(editrice, 'programmes/p1'))));

test('le lecteur ne supprime pas', () => assertFails(deleteDoc(doc(lecteur, 'programmes/p1'))));
