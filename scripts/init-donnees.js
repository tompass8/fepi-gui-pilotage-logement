// Crée la feuille de route préremplie, une seule fois.
// Usage : npm run init-donnees
import { initialiserAdmin } from './admin.js';
import { DATE_DEBUT, JALONS, PHASES, TACHES } from './contenu-initial.js';

if (process.argv.includes('--prod')) {
  console.log("L'initialisation de la vraie base sera disponible à l'étape 5.");
  process.exit(0);
}

const { db } = await initialiserAdmin();
const { FieldValue } = await import('firebase-admin/firestore');

try {
  const mission = db.doc('parametres/mission');
  if ((await mission.get()).exists) {
    console.error("Les données sont déjà initialisées : rien n'a été fait.");
    process.exit(1);
  }

  const maintenant = FieldValue.serverTimestamp();
  const horodatage = { creeLe: maintenant, modifieLe: maintenant };
  const lot = db.batch();

  lot.set(mission, { dateDebut: DATE_DEBUT, modifieLe: maintenant });
  for (const { id, ...phase } of PHASES) lot.set(db.doc(`phases/${id}`), { ...phase, ...horodatage });
  for (const tache of TACHES) {
    lot.set(db.collection('taches').doc(), {
      ...tache,
      faite: false,
      echeanceJours: null,
      faiteLe: null,
      ...horodatage,
    });
  }
  for (const jalon of JALONS) {
    lot.set(db.collection('jalons').doc(), { ...jalon, statut: 'pas_commence', ...horodatage });
  }

  await lot.commit();
  console.log(`Feuille de route créée : ${PHASES.length} phases, ${TACHES.length} tâches, ${JALONS.length} jalons.`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
