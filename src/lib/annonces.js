// Un seul message à la fois (« Tâche cochée — Annuler »), affiché 5 secondes.
// Un message d'erreur, lui, reste affiché jusqu'à ce qu'elle le ferme.
import { useSyncExternalStore } from 'react';

const DUREE = 5000;
let courante = null;
let compteur = 0;
let minuteur = null;
const abonnes = new Set();

function changer(valeur) {
  courante = valeur;
  abonnes.forEach((f) => f());
}

export function annonceCourante() {
  return courante;
}

export function annoncer(texte, { action, erreur = false } = {}) {
  clearTimeout(minuteur);
  compteur += 1;
  changer({ id: compteur, texte, action, erreur });
  if (!erreur) minuteur = setTimeout(() => changer(null), DUREE);
}

export function fermerAnnonce() {
  clearTimeout(minuteur);
  changer(null);
}

function abonner(rappel) {
  abonnes.add(rappel);
  return () => abonnes.delete(rappel);
}

export function useAnnonce() {
  return useSyncExternalStore(abonner, annonceCourante);
}
