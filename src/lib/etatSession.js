// État de la session, déduit de Firebase Auth et de la fiche « utilisateurs ».
// utilisateur : undefined (pas encore connu) | null (déconnectée) | objet Firebase
// profil : undefined (pas encore reçu) | { existe, depuisCache, nom, role }
// horsLigne : sans réseau, un profil jamais reçu ne peut pas arriver → 'attente_reseau'
export function etatSession({ utilisateur, profil, horsLigne = false }) {
  if (utilisateur === undefined) return 'chargement';
  if (utilisateur === null) return 'deconnectee';
  const profilInconnu = profil === undefined || (!profil.existe && profil.depuisCache);
  if (profilInconnu) return horsLigne ? 'attente_reseau' : 'chargement';
  if (!profil.existe) return 'sans_acces';
  return 'connectee';
}
