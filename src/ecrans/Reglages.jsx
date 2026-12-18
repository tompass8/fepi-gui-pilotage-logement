import { useRef } from 'react';
import { useSession } from '../lib/session.jsx';

const ROLES = { editrice: 'Éditrice', lecture: 'Lecture seule' };

export default function Reglages() {
  const { nom, role, seDeconnecter } = useSession();
  const confirmation = useRef(null);

  return (
    <>
      <h1>Réglages</h1>

      <section className="carte bloc">
        <h2>Mon compte</h2>
        <p>
          {nom} · {ROLES[role]}
        </p>
        <button type="button" className="bouton secondaire" onClick={() => confirmation.current.showModal()}>
          Se déconnecter
        </button>
      </section>

      <dialog ref={confirmation} className="dialogue" aria-labelledby="titre-deconnexion">
        <h2 id="titre-deconnexion">Se déconnecter de l'application ?</h2>
        <div className="dialogue-actions">
          <button type="button" className="bouton secondaire" onClick={() => confirmation.current.close()}>
            Annuler
          </button>
          <button type="button" className="bouton danger" onClick={seDeconnecter}>
            Se déconnecter
          </button>
        </div>
      </dialog>
    </>
  );
}
