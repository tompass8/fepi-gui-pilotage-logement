import { useState } from 'react';
import { avancementGlobal, phaseEnCours } from '../../lib/calculs.js';
import { useListe, useMission } from '../../lib/donnees.js';
import { aujourdhuiConakry, ecartJours } from '../../lib/format.js';
import { useSession } from '../../lib/session.jsx';
import Barre from './Barre.jsx';
import CartePhase from './CartePhase.jsx';
import FormulaireJalon from './FormulaireJalon.jsx';
import FormulairePhase from './FormulairePhase.jsx';
import FormulaireTache from './FormulaireTache.jsx';

export default function FeuilleDeRoute() {
  const { dateDebut, chargee: missionChargee } = useMission();
  const phases = useListe('phases');
  const taches = useListe('taches');
  const jalons = useListe('jalons');

  const chargee = missionChargee && phases.chargee && taches.chargee && jalons.chargee;
  if (!chargee) return <p className="a-venir">Chargement…</p>;
  if (phases.erreur || taches.erreur || jalons.erreur) {
    return <p className="message erreur">Impossible d'afficher la feuille de route. Réessayez plus tard.</p>;
  }
  if (!dateDebut || phases.elements.length === 0) {
    return (
      <>
        <h1>Feuille de route</h1>
        <p>La feuille de route n'a pas encore été préparée. Demandez à Tom de l'initialiser.</p>
      </>
    );
  }
  return (
    <ListePhases dateDebut={dateDebut} phases={phases.elements} taches={taches.elements} jalons={jalons.elements} />
  );
}

function ListePhases({ dateDebut, phases, taches, jalons }) {
  const { estEditrice } = useSession();
  const aujourdhuiJours = ecartJours(dateDebut, aujourdhuiConakry());
  const enCours = phaseEnCours(phases, taches, aujourdhuiJours);
  // Seule la phase en cours à l'ouverture de l'écran est dépliée.
  const [ouverteAuDepart] = useState(enCours?.id);
  // { type: 'tache' | 'jalon' | 'phase', phase, element? }
  const [edition, setEdition] = useState(null);
  const fermer = () => setEdition(null);

  const global = avancementGlobal(taches);
  const ordreSuivant = (liste) => Math.max(-1, ...liste.map((x) => x.ordre)) + 1;

  return (
    <>
      <h1>Feuille de route</h1>
      <section className="carte bloc resume">
        <Barre valeur={global} libelle="Avancement global" />
        <p>{global} % des tâches faites</p>
      </section>

      {phases.map((phase) => (
        <CartePhase
          key={phase.id}
          phase={phase}
          taches={taches.filter((t) => t.phaseId === phase.id)}
          jalons={jalons.filter((j) => j.phaseId === phase.id)}
          dateDebut={dateDebut}
          aujourdhuiJours={aujourdhuiJours}
          enCours={phase.id === enCours?.id}
          ouverteAuDepart={phase.id === ouverteAuDepart}
          estEditrice={estEditrice}
          onEditer={(type, element) => setEdition({ type, phase, element })}
        />
      ))}

      {edition?.type === 'tache' && (
        <FormulaireTache
          tache={edition.element}
          phaseId={edition.phase.id}
          ordre={ordreSuivant(taches.filter((t) => t.phaseId === edition.phase.id))}
          dateDebut={dateDebut}
          onFermer={fermer}
        />
      )}
      {edition?.type === 'jalon' && (
        <FormulaireJalon
          jalon={edition.element}
          phaseId={edition.phase.id}
          ordre={ordreSuivant(jalons)}
          dateDebut={dateDebut}
          onFermer={fermer}
        />
      )}
      {edition?.type === 'phase' && <FormulairePhase phase={edition.phase} dateDebut={dateDebut} onFermer={fermer} />}
    </>
  );
}
