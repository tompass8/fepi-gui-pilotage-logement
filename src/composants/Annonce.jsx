import { fermerAnnonce, useAnnonce } from '../lib/annonces.js';

export default function Annonce() {
  const annonce = useAnnonce();
  return (
    <div className="zone-annonce" aria-live={annonce?.erreur ? 'assertive' : 'polite'}>
      {annonce && (
        <div className={annonce.erreur ? 'annonce annonce-erreur' : 'annonce'} key={annonce.id}>
          <span>{annonce.texte}</span>
          {annonce.action && (
            <button
              type="button"
              className="bouton secondaire"
              onClick={() => {
                annonce.action.faire();
                fermerAnnonce();
              }}
            >
              {annonce.action.libelle}
            </button>
          )}
          {annonce.erreur && !annonce.action && (
            <button type="button" className="bouton secondaire" onClick={fermerAnnonce}>
              Fermer
            </button>
          )}
        </div>
      )}
    </div>
  );
}
