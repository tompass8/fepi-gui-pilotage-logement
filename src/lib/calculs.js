// Tous les calculs de l'application (fonctions pures, testées dans calculs.test.js).
import { sansAccents } from './format.js';
import { AVANCEMENTS_PROGRAMME, TYPES_PROGRAMME } from './libelles.js';

function pourcentage(faites, total) {
  return total === 0 ? 0 : Math.round((faites / total) * 100);
}

export function avancementPhase(taches, phaseId) {
  const dePhase = taches.filter((t) => t.phaseId === phaseId);
  return pourcentage(dePhase.filter((t) => t.faite).length, dePhase.length);
}

export function avancementGlobal(taches) {
  return pourcentage(taches.filter((t) => t.faite).length, taches.length);
}

export function jalonsAtteints(jalons) {
  return { faits: jalons.filter((j) => j.statut === 'fait').length, total: jalons.length };
}

export function prochainJalon(jalons, aujourdhuiJours) {
  const restants = jalons
    .filter((j) => j.statut !== 'fait')
    .sort((a, b) => a.echeanceJours - b.echeanceJours || a.ordre - b.ordre);
  if (restants.length === 0) return null;
  const jalon = restants[0];
  return { jalon, joursRestants: jalon.echeanceJours - aujourdhuiJours };
}

// Les phases se chevauchent : parmi celles qui contiennent aujourd'hui, la première qui a
// encore des tâches à faire ; si toutes sont finies, la dernière (spec §8).
export function phaseEnCours(phases, taches, aujourdhuiJours) {
  if (phases.length === 0) return null;
  const triees = [...phases].sort((a, b) => a.ordre - b.ordre);
  const j = aujourdhuiJours;

  if (j < Math.min(...triees.map((p) => p.debutJours))) return triees[0];
  if (j > Math.max(...triees.map((p) => p.finJours))) return triees[triees.length - 1];

  const candidates = triees.filter((p) => p.debutJours <= j && j <= p.finJours);
  if (candidates.length === 0) {
    return triees.find((p) => p.debutJours > j) ?? triees[triees.length - 1];
  }
  const resteAFaire = (p) => taches.some((t) => t.phaseId === p.id && !t.faite);
  return candidates.find(resteAFaire) ?? candidates[candidates.length - 1];
}

// ---------- Inventaire des programmes ----------

export function filtrerProgrammes(
  programmes,
  { recherche = '', type = '', avancement = '', ville = '', femmes = false, jeunes = false, diaspora = false } = {},
) {
  const mots = sansAccents(recherche).split(/\s+/).filter(Boolean);
  return programmes.filter((p) => {
    if (type && p.type !== type) return false;
    if (avancement && p.avancement !== avancement) return false;
    if (ville && p.ville !== ville) return false;
    if (femmes && !p.accesFemmes) return false;
    if (jeunes && !p.accesJeunes) return false;
    if (diaspora && !p.accesDiaspora) return false;
    if (mots.length === 0) return true;
    const texte = sansAccents([p.membre, p.nom, p.ville, p.quartier].filter(Boolean).join(' '));
    return mots.every((m) => texte.includes(m));
  });
}

function compterPar(programmes, champ, codes) {
  const totaux = Object.fromEntries(Object.keys(codes).map((c) => [c, { programmes: 0, logements: 0 }]));
  for (const p of programmes) {
    if (!totaux[p[champ]]) continue;
    totaux[p[champ]].programmes += 1;
    totaux[p[champ]].logements += p.nbLogements;
  }
  return totaux;
}

export function totauxInventaire(programmes) {
  const parAvancement = compterPar(programmes, 'avancement', AVANCEMENTS_PROGRAMME);
  return {
    programmes: programmes.length,
    logements: programmes.reduce((somme, p) => somme + p.nbLogements, 0),
    logementsLivres: parAvancement.livre.logements,
    parType: compterPar(programmes, 'type', TYPES_PROGRAMME),
    parAvancement,
  };
}

export function villesConnues(programmes) {
  return [...new Set(programmes.map((p) => p.ville).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));
}
