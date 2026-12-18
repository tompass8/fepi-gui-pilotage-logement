// Crée un compte (Auth) et sa fiche « utilisateurs » avec son rôle.
// Usage : npm run creer-compte -- --email a@b.gn --mot-de-passe xxxxxx --nom Halimatou --role editrice
import { parseArgs } from 'node:util';
import { initialiserAdmin } from './admin.js';

const { values } = parseArgs({
  options: {
    email: { type: 'string' },
    'mot-de-passe': { type: 'string' },
    nom: { type: 'string' },
    role: { type: 'string' },
    prod: { type: 'boolean', default: false },
  },
});

if (values.prod) {
  console.log("La création de compte sur la vraie base sera disponible à l'étape 5.");
  process.exit(0);
}

const { email, nom, role } = values;
const motDePasse = values['mot-de-passe'];
if (!email || !motDePasse || !nom || !role) {
  console.error('Il manque une information : --email, --mot-de-passe, --nom et --role sont obligatoires.');
  process.exit(1);
}
if (!['editrice', 'lecture'].includes(role)) {
  console.error('Le rôle doit être « editrice » ou « lecture ».');
  process.exit(1);
}
if (motDePasse.length < 6) {
  console.error('Le mot de passe doit faire au moins 6 caractères.');
  process.exit(1);
}

const { auth, db } = await initialiserAdmin();

try {
  const { uid } = await auth.createUser({ email, password: motDePasse, displayName: nom });
  await db.doc(`utilisateurs/${uid}`).set({ nom, role });
  console.log(`Compte créé : ${email} (${role})`);
} catch (e) {
  if (e.code === 'auth/email-already-exists') console.error(`Un compte existe déjà pour ${email}.`);
  else console.error(e.message);
  process.exit(1);
}
