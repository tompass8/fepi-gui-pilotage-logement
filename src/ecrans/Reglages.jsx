import { useState } from 'react';
import Dialogue from '../composants/Dialogue.jsx';
import { ROLES } from '../lib/libelles.js';
import { useSession } from '../lib/session.jsx';

export default function Reglages() {
  const { nom, role, seDeconnecter } = useSession();
  const [confirmer, setConfirmer] = useState(false);

  return (
    <>
      <h1>Réglages</h1>

      <section className="carte bloc">
        <h2>Mon compte</h2>
        <p>
          {nom} · {ROLES[role]}
        </p>
        <button type="button" className="bouton secondaire" onClick={() => setConfirmer(true)}>
          Se déconnecter
        </button>
      </section>

      <Dialogue ouvert={confirmer} titre="Se déconnecter de l'application ?" onFermer={() => setConfirmer(false)}>
        <div className="dialogue-actions">
          <button type="button" className="bouton secondaire" onClick={() => setConfirmer(false)}>
            Annuler
          </button>
          <button type="button" className="bouton danger" onClick={seDeconnecter}>
            Se déconnecter
          </button>
        </div>
      </Dialogue>
    </>
  );
}
