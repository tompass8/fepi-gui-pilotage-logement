// État de la session, déduit de Firebase Auth et de la fiche « utilisateurs ».
// utilisateur : undefined (pas encore connu) | null (déconnectée) | objet Firebase
// profil : undefined (pas encore reçu) | { existe, depuisCache, nom, role }
export function etatSession({ utilisateur, profil }) {
  if (utilisateur === undefined) return 'chargement';
  if (utilisateur === null) return 'deconnectee';
  if (profil === undefined) return 'chargement';
  if (!profil.existe) return profil.depuisCache ? 'chargement' : 'sans_acces';
  return 'connectee';
}
