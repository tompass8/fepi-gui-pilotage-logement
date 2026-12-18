// Toutes les écritures passent par ici : jamais attendues par l'écran (hors ligne, elles ne
// se terminent qu'au retour du réseau), comptées pour le bandeau, et un échec est annoncé.
import { annoncer } from './annonces.js';
import { suivreEcriture } from './reseau.js';

export function ecrire(promesse) {
  suivreEcriture(promesse).catch(() =>
    annoncer("La modification n'a pas pu être enregistrée. Réessayez.", { erreur: true }),
  );
}
