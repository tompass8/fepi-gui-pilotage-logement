// Feuille de route préremplie (spec §10). Les tâches sont des propositions, modifiables dans l'appli.
export const DATE_DEBUT = '2026-11-27';

export const PHASES = [
  {
    id: 'demarrage',
    ordre: 0,
    nom: 'Démarrage',
    livrable: 'Commission Logement constituée et feuille de route présentée au Bureau',
    debutJours: 0,
    finJours: 30,
  },
  {
    id: 'phase-1',
    ordre: 1,
    nom: 'Phase 1 — Faire connaissance et compter',
    livrable: 'Inventaire des programmes des membres',
    debutJours: 0,
    finJours: 92,
  },
  {
    id: 'phase-2',
    ordre: 2,
    nom: 'Phase 2 — Comprendre le terrain',
    livrable: "État des lieux de l'offre et de la demande",
    debutJours: 92,
    finJours: 181,
  },
  {
    id: 'phase-3',
    ordre: 3,
    nom: 'Phase 3 — Passer aux projets',
    livrable: "Dossiers de programmes présentés à l'État et aux bailleurs ; portes ouvertes ou salon de l'habitat",
    debutJours: 181,
    finJours: 365,
  },
  {
    id: 'phase-4',
    ordre: 4,
    nom: 'Phase 4 — Signer et faire le bilan',
    livrable: "Au moins 1 partenariat employeur ou bancaire signé ; bilan écrit pour l'Assemblée générale",
    debutJours: 300,
    finJours: 365,
  },
];

const taches = (phaseId, libelles) => libelles.map((libelle, ordre) => ({ phaseId, libelle, ordre }));

export const TACHES = [
  ...taches('demarrage', [
    'Cadrer la mission avec le Président',
    'Constituer la commission Logement (4 à 6 membres)',
    'Réunion de lancement avec les VP Financement, Promotion immobilière et Foncier',
    "Préparer le questionnaire d'inventaire",
    'Présenter la feuille de route au Bureau',
  ]),
  ...taches('phase-1', [
    'Envoyer le questionnaire aux membres',
    'Relancer les membres sans réponse',
    "Saisir les programmes dans l'inventaire",
    "Premier rendez-vous au ministère de l'Habitat",
  ]),
  ...taches('phase-2', [
    'Rencontrer banques et microfinance',
    'Rencontrer les grands employeurs',
    'Rencontrer les associations de locataires',
    'Recueillir les données sur la demande',
    "Rédiger l'état des lieux",
  ]),
  ...taches('phase-3', [
    'Choisir les programmes prioritaires',
    'Monter les dossiers de programmes',
    "Présenter les dossiers à l'État et aux bailleurs",
    "Organiser portes ouvertes ou salon de l'habitat",
  ]),
  ...taches('phase-4', [
    'Négocier un partenariat employeur ou bancaire',
    'Rédiger le bilan',
    "Présenter le bilan à l'Assemblée générale",
  ]),
];

export const JALONS = [
  { phaseId: 'demarrage', libelle: 'Feuille de route présentée au Bureau', echeanceJours: 30, ordre: 0 },
  { phaseId: 'phase-1', libelle: 'Inventaire des programmes des membres', echeanceJours: 92, ordre: 1 },
  { phaseId: 'phase-2', libelle: "État des lieux de l'offre et de la demande", echeanceJours: 181, ordre: 2 },
  { phaseId: 'phase-3', libelle: "Dossiers présentés à l'État et aux bailleurs", echeanceJours: 300, ordre: 3 },
  { phaseId: 'phase-3', libelle: "Portes ouvertes ou salon de l'habitat organisé", echeanceJours: 330, ordre: 4 },
  { phaseId: 'phase-4', libelle: 'Au moins 1 partenariat signé', echeanceJours: 365, ordre: 5 },
  { phaseId: 'phase-4', libelle: "Bilan écrit pour l'Assemblée générale", echeanceJours: 365, ordre: 6 },
];
