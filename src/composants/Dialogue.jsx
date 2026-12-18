import { useEffect, useId, useRef } from 'react';

// Fenêtre modale native. Le contenu n'est monté que lorsqu'elle est ouverte
// (un formulaire repart donc de zéro à chaque ouverture).
export default function Dialogue({ ouvert, titre, onFermer, children }) {
  const ref = useRef(null);
  const idTitre = useId();

  useEffect(() => {
    const fenetre = ref.current;
    if (ouvert && !fenetre.open) fenetre.showModal();
    if (!ouvert && fenetre.open) fenetre.close();
  }, [ouvert]);

  return (
    <dialog ref={ref} className="dialogue" aria-labelledby={idTitre} onClose={onFermer}>
      {ouvert && (
        <>
          <h2 id={idTitre}>{titre}</h2>
          {children}
        </>
      )}
    </dialog>
  );
}
