// Dates sans heure (« AAAA-MM-JJ ») : calculs en UTC pour éviter tout décalage d'heure d'été.
const UN_JOUR = 24 * 60 * 60 * 1000;

const versDate = (iso) => new Date(`${iso}T00:00:00Z`);
const versIso = (date) => date.toISOString().slice(0, 10);

const AUJOURDHUI = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Conakry',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const AFFICHAGE = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function aujourdhuiConakry(maintenant = new Date()) {
  return AUJOURDHUI.format(maintenant);
}

export function ajouterJours(dateIso, jours) {
  return versIso(new Date(versDate(dateIso).getTime() + jours * UN_JOUR));
}

export function ecartJours(depuisIso, jusquaIso) {
  return Math.round((versDate(jusquaIso) - versDate(depuisIso)) / UN_JOUR);
}

export function formaterDate(dateIso) {
  return AFFICHAGE.format(versDate(dateIso));
}
