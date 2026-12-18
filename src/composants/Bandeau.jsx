import { useEffect, useRef, useState } from 'react';
import { useEtatReseau } from '../lib/reseau.js';

const TEXTES = {
  hors_ligne: 'Hors ligne — vos modifications seront envoyées au retour du réseau',
  envoi: 'Envoi de vos modifications…',
  a_jour: 'Tout est à jour',
};

export default function Bandeau() {
  const etat = useEtatReseau();
  const precedent = useRef(etat);
  const [aJour, setAJour] = useState(false);

  useEffect(() => {
    const venaitDEnvoyer = precedent.current === 'envoi';
    precedent.current = etat;
    if (venaitDEnvoyer && etat === null) {
      setAJour(true);
      const minuteur = setTimeout(() => setAJour(false), 3000);
      return () => clearTimeout(minuteur);
    }
    setAJour(false);
    return undefined;
  }, [etat]);

  const cle = etat ?? (aJour ? 'a_jour' : null);
  return (
    <div role="status" aria-live="polite" className={cle ? `bandeau bandeau-${cle}` : 'bandeau-vide'}>
      {cle && TEXTES[cle]}
    </div>
  );
}
