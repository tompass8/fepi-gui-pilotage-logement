import { readFileSync } from 'node:fs';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc } from 'firebase/firestore';

export function preparerEnvironnement() {
  return initializeTestEnvironment({
    projectId: 'demo-pilotage-logement',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  });
}

// Base vide + deux comptes : « halimatou » (éditrice) et « lecteur » (lecture seule).
// `docs` : documents supplémentaires à poser sans passer par les règles.
export async function remettreAZero(env, docs = {}) {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    const tous = {
      'utilisateurs/halimatou': { nom: 'Halimatou', role: 'editrice' },
      'utilisateurs/lecteur': { nom: 'Lecteur', role: 'lecture' },
      ...docs,
    };
    for (const [chemin, donnees] of Object.entries(tous)) await setDoc(doc(db, chemin), donnees);
  });
}
