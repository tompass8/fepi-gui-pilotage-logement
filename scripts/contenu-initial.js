// Feuille de route préremplie, reprise de « Feuille de route VP Logement.pptx » (Documents-mission).
// Tout reste modifiable dans l'appli.
export const DATE_DEBUT = '2026-11-27';

export const PHASES = [
  {
    id: 'demarrage',
    ordre: 0,
    nom: 'Démarrage',
    livrable: "Une équipe, un plan validé et un premier contact avec l'État",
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
    'Caler les attentes avec le Président et valider la feuille de route',
    'Réunir les VP Financement, Promotion immobilière et Foncier',
    'Former une commission Logement de 4 à 6 membres volontaires',
    'Envoyer la fiche de recensement à tous les membres',
    "Demander un premier rendez-vous au ministère de l'Habitat",
  ]),
  ...taches('phase-1', [
    'Diffuser une fiche de recensement courte (10 minutes à remplir)',
    'Relancer les membres par téléphone',
    "Rassembler les réponses dans l'inventaire",
    "Rencontrer le ministère de l'Habitat",
    'Premiers contacts avec banques et employeurs',
  ]),
  ...taches('phase-2', [
    'Choisir quelques zones prioritaires',
    "Compléter l'inventaire avec prix et volumes",
    'Entretiens avec employeurs, banques, locataires et diaspora',
    "Croiser l'offre et la demande pour voir les manques",
    "Rédiger, faire valider et publier l'état des lieux",
  ]),
  ...taches('phase-3', [
    'Choisir 2 ou 3 programmes prioritaires avec les membres',
    'Monter un dossier clair par programme (besoin, terrain, prix, financement)',
    "Rédiger une note pour l'État (crédit long, location-accession, épargne-logement)",
    'Présenter au ministère et aux bailleurs, puis ajuster',
    "Organiser des portes ouvertes ou un salon de l'habitat",
  ]),
  ...taches('phase-4', [
    'Cibler 3 à 5 grands employeurs pour loger leurs salariés',
    "Négocier une offre de crédit ou d'épargne-logement avec une banque",
    'Faire valider puis signer les conventions',
    "Écrire le bilan pour le rapport annuel de l'AG",
    "Préparer la feuille de route de l'année suivante",
  ]),
];

// « Les jalons à suivre au Bureau » (feuille de route de Halimatou).
export const JALONS = [
  { phaseId: 'demarrage', libelle: 'Équipe en place et feuille de route validée', echeanceJours: 30, ordre: 0 },
  { phaseId: 'phase-1', libelle: 'Inventaire des programmes présenté au Bureau', echeanceJours: 92, ordre: 1 },
  { phaseId: 'phase-2', libelle: "État des lieux de l'offre et de la demande publié", echeanceJours: 181, ordre: 2 },
  {
    phaseId: 'phase-3',
    libelle: "Dossiers de programmes présentés à l'État et aux bailleurs",
    echeanceJours: 365,
    ordre: 3,
  },
  { phaseId: 'phase-4', libelle: 'Au moins 1 partenariat employeur ou bancaire signé', echeanceJours: 365, ordre: 4 },
  { phaseId: 'phase-4', libelle: "Bilan de la mission intégré au rapport annuel de l'AG", echeanceJours: 365, ordre: 5 },
];
