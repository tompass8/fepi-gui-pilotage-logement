// Tous les calculs de l'application (fonctions pures, testées dans calculs.test.js).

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
