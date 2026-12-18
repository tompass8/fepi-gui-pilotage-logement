import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, test } from 'vitest';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

let env;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-pilotage-logement',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  });
});

afterAll(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'utilisateurs/halimatou'), { nom: 'Halimatou', role: 'editrice' });
    await setDoc(doc(db, 'utilisateurs/lecteur'), { nom: 'Lecteur', role: 'lecture' });
  });
});

const bd = (uid) => env.authenticatedContext(uid).firestore();

test('une personne non connectée ne lit aucune fiche utilisateurs', () =>
  assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'utilisateurs/halimatou'))));

test('chacune lit sa propre fiche', () =>
  assertSucceeds(getDoc(doc(bd('lecteur'), 'utilisateurs/lecteur'))));

test("personne ne lit la fiche d'une autre", () =>
  assertFails(getDoc(doc(bd('lecteur'), 'utilisateurs/halimatou'))));

test("même l'éditrice ne peut pas changer son rôle", () =>
  assertFails(updateDoc(doc(bd('halimatou'), 'utilisateurs/halimatou'), { role: 'lecture' })));

test("personne ne crée de fiche utilisateurs depuis l'appli", () =>
  assertFails(setDoc(doc(bd('inconnu'), 'utilisateurs/inconnu'), { nom: 'X', role: 'editrice' })));

test("une collection non prévue est fermée, même pour l'éditrice", () =>
  assertFails(setDoc(doc(bd('halimatou'), 'divers/x'), { a: 1 })));
