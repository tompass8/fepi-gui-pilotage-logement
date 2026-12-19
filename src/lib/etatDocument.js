// État de la lecture d'un document : ne dire « introuvable » que si le serveur l'a confirmé.
// lecture : undefined (pas encore de réponse) | { existe, depuisCache } | { erreur: true }
export function etatDocument(lecture) {
  if (lecture === undefined) return 'chargement';
  if (lecture.erreur) return 'erreur';
  if (!lecture.existe) return lecture.depuisCache ? 'chargement' : 'introuvable';
  return 'present';
}
