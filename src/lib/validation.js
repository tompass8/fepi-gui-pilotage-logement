import { lireMontant } from './format.js';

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

// ---------- Fiche programme (valeurs brutes du formulaire) ----------

const MAX_MONTANT = 1000000000000;

const LIMITES_TEXTE = {
  membre: [120, "Le nom de l'entreprise est trop long (120 caractères au plus)."],
  nom: [120, 'Le nom du programme est trop long (120 caractères au plus).'],
  ville: [80, 'Le nom de la ville est trop long (80 caractères au plus).'],
  quartier: [80, 'Le nom du quartier est trop long (80 caractères au plus).'],
  financement: [200, 'Le mode de financement est trop long (200 caractères au plus).'],
  contact: [200, 'Le contact est trop long (200 caractères au plus).'],
  remarques: [2000, 'Les remarques sont trop longues (2000 caractères au plus).'],
};

function erreurMontant(texte) {
  const montant = lireMontant(texte);
  if (montant === null) return null;
  if (Number.isNaN(montant) || montant > MAX_MONTANT) return 'Écrivez le montant en chiffres, par exemple 1 500 000.';
  return null;
}

export function erreursProgramme(f) {
  const erreurs = {};

  if (!f.membre.trim()) erreurs.membre = "Écrivez le nom de l'entreprise membre.";
  if (!f.nom.trim()) erreurs.nom = 'Écrivez le nom du programme.';
  if (!f.ville.trim()) erreurs.ville = 'Écrivez la ville.';
  for (const [champ, [max, message]] of Object.entries(LIMITES_TEXTE)) {
    if (!erreurs[champ] && f[champ].trim().length > max) erreurs[champ] = message;
  }

  if (!f.type) erreurs.type = 'Choisissez le type de logements.';
  if (!f.avancement) erreurs.avancement = "Choisissez l'avancement.";

  const logements = f.nbLogements.replace(/\s/g, '');
  if (!logements) erreurs.nbLogements = 'Indiquez le nombre de logements.';
  else if (!/^\d+$/.test(logements) || Number(logements) < 1 || Number(logements) > 100000) {
    erreurs.nbLogements = 'Le nombre de logements doit être un nombre entier, au moins 1.';
  }

  const erreurMin = erreurMontant(f.prixMin);
  const erreurMax = erreurMontant(f.prixMax);
  if (erreurMin) erreurs.prixMin = erreurMin;
  if (erreurMax) erreurs.prixMax = erreurMax;
  const min = lireMontant(f.prixMin);
  const max = lireMontant(f.prixMax);
  if (!erreurMin && !erreurMax && min !== null && max !== null && min > max) {
    erreurs.prixMax = 'Le prix maximum doit être supérieur ou égal au prix minimum.';
  }

  if (f.dateLivraison) {
    const erreurDate = validerDate(f.dateLivraison);
    if (erreurDate) erreurs.dateLivraison = erreurDate;
  }

  return erreurs;
}
