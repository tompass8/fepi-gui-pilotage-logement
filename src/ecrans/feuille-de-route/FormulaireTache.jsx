import { useState } from 'react';
import Dialogue from '../../composants/Dialogue.jsx';
import { annoncer } from '../../lib/annonces.js';
import { ajouter, modifier, supprimer } from '../../lib/donnees.js';
import { ajouterJours, ecartJours } from '../../lib/format.js';
import { validerDate, validerTache } from '../../lib/validation.js';
import Suppression from './Suppression.jsx';

export default function FormulaireTache({ tache, phaseId, ordre, dateDebut, onFermer }) {
  const [libelle, setLibelle] = useState(tache?.libelle ?? '');
  const [echeance, setEcheance] = useState(
    tache?.echeanceJours != null ? ajouterJours(dateDebut, tache.echeanceJours) : '',
  );
  const [erreur, setErreur] = useState('');

  function enregistrer(e) {
    e.preventDefault();
    const probleme = validerTache({ libelle }) ?? (echeance ? validerDate(echeance) : null);
    if (probleme) {
      setErreur(probleme);
      return;
    }
    const champs = { libelle: libelle.trim(), echeanceJours: echeance ? ecartJours(dateDebut, echeance) : null };
    if (tache) modifier('taches', tache.id, champs);
    else ajouter('taches', { ...champs, phaseId, faite: false, faiteLe: null, ordre });
    annoncer('Tâche enregistrée');
    onFermer();
  }

  function effacer() {
    supprimer('taches', tache.id);
    annoncer('Tâche supprimée');
    onFermer();
  }

  return (
    <Dialogue ouvert titre={tache ? 'Modifier la tâche' : 'Nouvelle tâche'} onFermer={onFermer}>
      <form className="formulaire" onSubmit={enregistrer} noValidate>
        <label htmlFor="tache-libelle">Nom de la tâche</label>
        <input id="tache-libelle" value={libelle} onChange={(e) => setLibelle(e.target.value)} autoFocus />

        <label htmlFor="tache-echeance">Échéance (facultative)</label>
        <input id="tache-echeance" type="date" value={echeance} onChange={(e) => setEcheance(e.target.value)} />

        {erreur && (
          <p className="message erreur" role="alert">
            {erreur}
          </p>
        )}

        <div className="dialogue-actions">
          <button type="button" className="bouton secondaire" onClick={onFermer}>
            Annuler
          </button>
          <button type="submit" className="bouton principal">
            Enregistrer
          </button>
        </div>
      </form>

      {tache && (
        <Suppression
          libelleBouton="Supprimer la tâche"
          question={`Supprimer la tâche « ${tache.libelle} » ? Cette action est définitive.`}
          onSupprimer={effacer}
        />
      )}
    </Dialogue>
  );
}
