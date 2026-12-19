// Filtres de l'inventaire gardés dans l'adresse (?q=…&type=…), pour les retrouver en revenant d'une fiche.
export const FILTRES_VIDES = {
  recherche: '',
  type: '',
  avancement: '',
  ville: '',
  femmes: false,
  jeunes: false,
  diaspora: false,
};

const CLES = { recherche: 'q', type: 'type', avancement: 'avancement', ville: 'ville' };
const CASES = ['femmes', 'jeunes', 'diaspora'];

export function lireFiltres(params) {
  const filtres = { ...FILTRES_VIDES };
  for (const [champ, cle] of Object.entries(CLES)) filtres[champ] = params.get(cle) ?? '';
  for (const c of CASES) filtres[c] = params.get(c) === '1';
  return filtres;
}

export function versParams(filtres) {
  const params = new URLSearchParams();
  for (const [champ, cle] of Object.entries(CLES)) if (filtres[champ]) params.set(cle, filtres[champ]);
  for (const c of CASES) if (filtres[c]) params.set(c, '1');
  return params;
}

// Nombre de filtres actifs, hors recherche.
export function nombreFiltres(filtres) {
  return ['type', 'avancement', 'ville', ...CASES].filter((c) => filtres[c]).length;
}
