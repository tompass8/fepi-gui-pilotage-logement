// Vérification des formulaires : renvoie un message en français, ou null si tout va bien.
// Les limites sont les mêmes que dans firestore.rules.

export function validerDate(texte) {
  if (!texte) return 'Choisissez une date.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texte)) return "Cette date n'existe pas.";
  const date = new Date(`${texte}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== texte) return "Cette date n'existe pas.";
  return null;
}

export function validerTache({ libelle }) {
  const texte = libelle.trim();
  if (!texte) return 'Écrivez le nom de la tâche.';
  if (texte.length > 200) return 'Le nom de la tâche est trop long (200 caractères au plus).';
  return null;
}

export function validerJalon({ libelle, echeance }) {
  const texte = libelle.trim();
  if (!texte) return 'Écrivez le nom du jalon.';
  if (texte.length > 200) return 'Le nom du jalon est trop long (200 caractères au plus).';
  if (!echeance) return "Choisissez la date d'échéance.";
  return validerDate(echeance);
}

export function validerPhase({ nom, livrable, debut, fin }) {
  const texte = nom.trim();
  if (!texte) return 'Écrivez le nom de la phase.';
  if (texte.length > 100) return 'Le nom de la phase est trop long (100 caractères au plus).';
  if (livrable.trim().length > 300) return 'Le livrable est trop long (300 caractères au plus).';
  const erreurDate = validerDate(debut) ?? validerDate(fin);
  if (erreurDate) return erreurDate;
  if (fin < debut) return 'La date de fin doit être après la date de début.';
  return null;
}
