// État du réseau et des envois en attente, pour le bandeau en haut de l'écran.
import { useSyncExternalStore } from 'react';

let envoisEnAttente = 0;
const abonnes = new Set();

function prevenir() {
  abonnes.forEach((f) => f());
}

export function nombreEnvoisEnAttente() {
  return envoisEnAttente;
}

// Seul point d'entrée des écritures Firestore : l'écran n'attend jamais la promesse
// (hors ligne, elle ne se termine qu'au retour du réseau).
export function suivreEcriture(promesse) {
  envoisEnAttente += 1;
  prevenir();
  return promesse.finally(() => {
    envoisEnAttente -= 1;
    prevenir();
  });
}

export function etatBandeau({ enLigne, envoisEnAttente: attente }) {
  if (!enLigne) return 'hors_ligne';
  if (attente > 0) return 'envoi';
  return null;
}

function abonner(rappel) {
  abonnes.add(rappel);
  window.addEventListener('online', rappel);
  window.addEventListener('offline', rappel);
  return () => {
    abonnes.delete(rappel);
    window.removeEventListener('online', rappel);
    window.removeEventListener('offline', rappel);
  };
}

const lireEtat = () => etatBandeau({ enLigne: navigator.onLine, envoisEnAttente });

export function useEtatReseau() {
  return useSyncExternalStore(abonner, lireEtat);
}
