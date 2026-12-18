import { useState } from 'react';

// Bouton « Supprimer… » qui demande confirmation avant d'agir.
export default function Suppression({ libelleBouton, question, onSupprimer }) {
  const [confirmer, setConfirmer] = useState(false);

  if (!confirmer) {
    return (
      <button type="button" className="bouton lien-danger" onClick={() => setConfirmer(true)}>
        {libelleBouton}
      </button>
    );
  }
  return (
    <div className="confirmation" role="alert">
      <p>{question}</p>
      <div className="dialogue-actions">
        <button type="button" className="bouton secondaire" onClick={() => setConfirmer(false)}>
          Annuler
        </button>
        <button type="button" className="bouton danger" onClick={onSupprimer}>
          Supprimer
        </button>
      </div>
    </div>
  );
}
