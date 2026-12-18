import { useEffect, useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { annoncer } from '../../lib/annonces.js';
import { avancementPhase } from '../../lib/calculs.js';
import { modifier } from '../../lib/donnees.js';
import { ajouterJours, aujourdhuiConakry, formaterDate } from '../../lib/format.js';
import { STATUTS_JALON } from '../../lib/libelles.js';
import Barre from './Barre.jsx';

function basculer(tache, faite) {
  const avant = { faite, faiteLe: tache.faiteLe ?? null };
  const apres = faite ? { faite: false, faiteLe: null } : { faite: true, faiteLe: aujourdhuiConakry() };
  modifier('taches', tache.id, apres);
  annoncer(apres.faite ? 'Tâche cochée' : 'Tâche décochée', {
    action: { libelle: 'Annuler', faire: () => modifier('taches', tache.id, avant) },
  });
}

const jours = (n) => (n > 1 ? `${n} jours` : `${n} jour`);

export default function CartePhase({
  phase,
  taches,
  jalons,
  dateDebut,
  aujourdhuiJours,
  enCours,
  ouverteAuDepart,
  estEditrice,
  onEditer,
}) {
  const [ouverte, setOuverte] = useState(ouverteAuDepart);
  // Coche affichée tout de suite, en attendant que la base locale la confirme (évite un clignotement).
  const [coches, setCoches] = useState({});
  const estCochee = (t) => coches[t.id] ?? t.faite;
  useEffect(() => {
    setCoches((c) => {
      const restantes = Object.fromEntries(
        Object.entries(c).filter(([id, valeur]) => taches.find((t) => t.id === id)?.faite !== valeur),
      );
      return Object.keys(restantes).length === Object.keys(c).length ? c : restantes;
    });
  }, [taches]);
  function cocher(t) {
    const faite = estCochee(t);
    setCoches((c) => ({ ...c, [t.id]: !faite }));
    basculer(t, faite);
  }
  const pourcent = avancementPhase(taches, phase.id);
  const date = (j) => formaterDate(ajouterJours(dateDebut, j));

  return (
    <details className="carte phase" open={ouverte} onToggle={(e) => setOuverte(e.currentTarget.open)}>
      <summary>
        <span className="phase-titre">
          {phase.nom}
          {enCours && <span className="pastille en_cours">En cours</span>}
        </span>
        <span className="phase-dates">
          {date(phase.debutJours)} → {date(phase.finJours)}
        </span>
        <span className="phase-avancement">
          <Barre valeur={pourcent} libelle={`Avancement de ${phase.nom}`} />
          <span>{pourcent} %</span>
        </span>
      </summary>

      <div className="phase-contenu">
        {phase.livrable && (
          <p>
            <strong>Livrable :</strong> {phase.livrable}
          </p>
        )}
        {estEditrice && (
          <button type="button" className="bouton secondaire" onClick={() => onEditer('phase')}>
            Modifier la phase
          </button>
        )}

        <h3>Tâches</h3>
        {taches.length === 0 && <p className="a-venir">Aucune tâche.</p>}
        <ul className="liste-taches">
          {taches.map((t) => {
            const faite = estCochee(t);
            const enRetard = !faite && t.echeanceJours != null && t.echeanceJours < aujourdhuiJours;
            return (
              <li key={t.id} className={faite ? 'faite' : undefined}>
                <label>
                  <input type="checkbox" checked={faite} disabled={!estEditrice} onChange={() => cocher(t)} />
                  <span>
                    {t.libelle}
                    {t.echeanceJours != null && (
                      <small className={enRetard ? 'retard' : undefined}>
                        {' '}
                        · {enRetard ? 'en retard, prévu le' : 'pour le'} {date(t.echeanceJours)}
                      </small>
                    )}
                  </span>
                </label>
                {estEditrice && (
                  <button
                    type="button"
                    className="bouton-icone"
                    aria-label={`Modifier la tâche « ${t.libelle} »`}
                    onClick={() => onEditer('tache', t)}
                  >
                    <Pencil aria-hidden="true" size={20} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        {estEditrice && (
          <button type="button" className="bouton lien-ajout" onClick={() => onEditer('tache')}>
            <Plus aria-hidden="true" size={20} /> Ajouter une tâche
          </button>
        )}

        <h3>Jalons</h3>
        {jalons.length === 0 && <p className="a-venir">Aucun jalon.</p>}
        <ul className="liste-jalons">
          {jalons.map((j) => {
            const retard = j.statut !== 'fait' ? aujourdhuiJours - j.echeanceJours : 0;
            return (
              <li key={j.id}>
                <div>
                  <span className="jalon-libelle">{j.libelle}</span>
                  <span className={`pastille ${j.statut}`}>{STATUTS_JALON[j.statut]}</span>
                  <small className={retard > 0 ? 'retard' : undefined}>
                    {retard > 0 ? `en retard de ${jours(retard)} · ` : 'pour le '}
                    {date(j.echeanceJours)}
                  </small>
                </div>
                {estEditrice && (
                  <button
                    type="button"
                    className="bouton-icone"
                    aria-label={`Modifier le jalon « ${j.libelle} »`}
                    onClick={() => onEditer('jalon', j)}
                  >
                    <Pencil aria-hidden="true" size={20} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        {estEditrice && (
          <button type="button" className="bouton lien-ajout" onClick={() => onEditer('jalon')}>
            <Plus aria-hidden="true" size={20} /> Ajouter un jalon
          </button>
        )}
      </div>
    </details>
  );
}
