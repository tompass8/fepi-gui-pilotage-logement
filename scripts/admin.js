// firebase-admin branché sur les émulateurs locaux (la vraie base arrive à l'étape 5).
const AUTH = '127.0.0.1:9099';
const FIRESTORE = '127.0.0.1:8080';

export const MESSAGE_EMULATEURS = "Les émulateurs ne tournent pas : lancez d'abord « npm run emulateurs ».";

// firebase-admin réessaie sans fin si l'émulateur est arrêté : on vérifie d'abord, en 2 s au plus.
export async function emulateurJoignable(hote) {
  try {
    await fetch(`http://${hote}/`, { signal: AbortSignal.timeout(2000) });
    return true;
  } catch {
    return false;
  }
}

export async function initialiserAdmin() {
  if (!(await emulateurJoignable(AUTH)) || !(await emulateurJoignable(FIRESTORE))) {
    console.error(MESSAGE_EMULATEURS);
    process.exit(1);
  }

  // À fixer avant de charger firebase-admin.
  process.env.FIREBASE_AUTH_EMULATOR_HOST = AUTH;
  process.env.FIRESTORE_EMULATOR_HOST = FIRESTORE;

  const { initializeApp } = await import('firebase-admin/app');
  const { getAuth } = await import('firebase-admin/auth');
  const { getFirestore } = await import('firebase-admin/firestore');

  initializeApp({ projectId: 'demo-pilotage-logement' });
  return { auth: getAuth(), db: getFirestore() };
}
