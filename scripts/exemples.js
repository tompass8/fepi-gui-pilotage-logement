// Ajoute les programmes d'exemple, une seule fois.
// Usage : npm run exemples
import { initialiserAdmin } from './admin.js';
import { EXEMPLES_PROGRAMMES } from './exemples-programmes.js';

const { db } = await initialiserAdmin();
const { FieldValue } = await import('firebase-admin/firestore');

try {
  const deja = await db.collection('programmes').where('exemple', '==', true).limit(1).get();
  if (!deja.empty) {
    console.error("Les exemples sont déjà là : rien n'a été fait.");
    process.exit(1);
  }
  const maintenant = FieldValue.serverTimestamp();
  const lot = db.batch();
  for (const programme of EXEMPLES_PROGRAMMES) {
    lot.set(db.collection('programmes').doc(), { ...programme, creeLe: maintenant, modifieLe: maintenant });
  }
  await lot.commit();
  console.log(
    `${EXEMPLES_PROGRAMMES.length} programmes d'exemple ajoutés. Supprimez-les quand vous voulez dans Réglages.`,
  );
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
