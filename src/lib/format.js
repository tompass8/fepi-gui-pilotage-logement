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

// On assemble année, mois et jour nous-mêmes : la mise en forme complète varie selon les navigateurs.
export function aujourdhuiConakry(maintenant = new Date()) {
  const parties = Object.fromEntries(AUJOURDHUI.formatToParts(maintenant).map((p) => [p.type, p.value]));
  return `${parties.year}-${parties.month}-${parties.day}`;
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

const NOMBRE = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });

export function formaterNombre(nombre) {
  return NOMBRE.format(nombre);
}

export function formaterGNF(montant) {
  return `${NOMBRE.format(montant)} GNF`;
}

// Montant saisi : vide → null ; « 1 500 000 », « 1.500.000 », « 1500000 GNF » → 1500000 ; sinon NaN.
export function lireMontant(texte) {
  const nettoye = texte.replace(/gnf/gi, '').replace(/[\s.]/g, '');
  if (nettoye === '') return null;
  if (!/^\d+$/.test(nettoye)) return NaN;
  return Number(nettoye);
}

export function sansAccents(texte) {
  return texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}
