import { useState } from 'react';
import Dialogue from '../../composants/Dialogue.jsx';
import { annoncer } from '../../lib/annonces.js';
import { ajouter, modifier, supprimer } from '../../lib/donnees.js';
import { ajouterJours, ecartJours } from '../../lib/format.js';
import { STATUTS_JALON } from '../../lib/libelles.js';
import { validerJalon } from '../../lib/validation.js';
import Suppression from './Suppression.jsx';

export default function FormulaireJalon({ jalon, phaseId, ordre, dateDebut, onFermer }) {
  const [libelle, setLibelle] = useState(jalon?.libelle ?? '');
  const [statut, setStatut] = useState(jalon?.statut ?? 'pas_commence');
  const [echeance, setEcheance] = useState(jalon ? ajouterJours(dateDebut, jalon.echeanceJours) : '');
  const [erreur, setErreur] = useState('');

  function enregistrer(e) {
    e.preventDefault();
    const probleme = validerJalon({ libelle, statut, echeance });
    if (probleme) {
      setErreur(probleme);
      return;
    }
    const champs = { libelle: libelle.trim(), statut, echeanceJours: ecartJours(dateDebut, echeance) };
    if (jalon) modifier('jalons', jalon.id, champs);
    else ajouter('jalons', { ...champs, phaseId, ordre });
    annoncer('Jalon enregistré');
    onFermer();
  }

  function effacer() {
    supprimer('jalons', jalon.id);
    annoncer('Jalon supprimé');
    onFermer();
  }

  return (
    <Dialogue ouvert titre={jalon ? 'Modifier le jalon' : 'Nouveau jalon'} onFermer={onFermer}>
      <form className="formulaire" onSubmit={enregistrer} noValidate>
        <label htmlFor="jalon-libelle">Nom du jalon</label>
        <input id="jalon-libelle" value={libelle} onChange={(e) => setLibelle(e.target.value)} autoFocus />

        <fieldset className="choix-statut">
          <legend>Statut</legend>
          {Object.entries(STATUTS_JALON).map(([code, texte]) => (
            <label key={code} className={`choix ${code}`}>
              <input
                type="radio"
                name="statut"
                value={code}
                checked={statut === code}
                onChange={() => setStatut(code)}
              />
              {texte}
            </label>
          ))}
        </fieldset>

        <label htmlFor="jalon-echeance">Échéance</label>
        <input id="jalon-echeance" type="date" value={echeance} onChange={(e) => setEcheance(e.target.value)} />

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

      {jalon && (
        <Suppression
          libelleBouton="Supprimer le jalon"
          question={`Supprimer le jalon « ${jalon.libelle} » ? Cette action est définitive.`}
          onSupprimer={effacer}
        />
      )}
    </Dialogue>
  );
}
