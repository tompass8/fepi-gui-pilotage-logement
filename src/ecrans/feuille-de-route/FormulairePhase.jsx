import { useState } from 'react';
import Dialogue from '../../composants/Dialogue.jsx';
import { annoncer } from '../../lib/annonces.js';
import { modifier } from '../../lib/donnees.js';
import { ajouterJours, ecartJours } from '../../lib/format.js';
import { validerPhase } from '../../lib/validation.js';

export default function FormulairePhase({ phase, dateDebut, onFermer }) {
  const [nom, setNom] = useState(phase.nom);
  const [livrable, setLivrable] = useState(phase.livrable ?? '');
  const [debut, setDebut] = useState(ajouterJours(dateDebut, phase.debutJours));
  const [fin, setFin] = useState(ajouterJours(dateDebut, phase.finJours));
  const [erreur, setErreur] = useState('');

  function enregistrer(e) {
    e.preventDefault();
    const probleme = validerPhase({ nom, livrable, debut, fin });
    if (probleme) {
      setErreur(probleme);
      return;
    }
    modifier('phases', phase.id, {
      nom: nom.trim(),
      livrable: livrable.trim(),
      debutJours: ecartJours(dateDebut, debut),
      finJours: ecartJours(dateDebut, fin),
    });
    annoncer('Phase enregistrée');
    onFermer();
  }

  return (
    <Dialogue ouvert titre="Modifier la phase" onFermer={onFermer}>
      <form className="formulaire" onSubmit={enregistrer} noValidate>
        <label htmlFor="phase-nom">Nom de la phase</label>
        <input id="phase-nom" value={nom} onChange={(e) => setNom(e.target.value)} />

        <label htmlFor="phase-livrable">Livrable</label>
        <textarea id="phase-livrable" rows={3} value={livrable} onChange={(e) => setLivrable(e.target.value)} />

        <label htmlFor="phase-debut">Date de début</label>
        <input id="phase-debut" type="date" value={debut} onChange={(e) => setDebut(e.target.value)} />

        <label htmlFor="phase-fin">Date de fin</label>
        <input id="phase-fin" type="date" value={fin} onChange={(e) => setFin(e.target.value)} />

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
    </Dialogue>
  );
}
