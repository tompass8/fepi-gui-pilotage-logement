import { useRegisterSW } from 'virtual:pwa-register/react';

const UNE_HEURE = 60 * 60 * 1000;

// L'appli installée peut rester ouverte des jours : on vérifie s'il existe une nouvelle version
// toutes les heures et chaque fois qu'elle revient au premier plan.
function surveillerMisesAJour(_url, inscription) {
  if (!inscription) return;
  const verifier = () => {
    if (navigator.onLine) inscription.update().catch(() => {});
  };
  setInterval(verifier, UNE_HEURE);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') verifier();
  });
}

export default function MiseAJour() {
  const {
    needRefresh: [nouvelleVersion],
    updateServiceWorker,
  } = useRegisterSW({ onRegisteredSW: surveillerMisesAJour });

  if (!nouvelleVersion) return null;
  return (
    <div className="mise-a-jour" role="alert">
      <span>Une nouvelle version est disponible</span>
      <button type="button" className="bouton principal" onClick={() => updateServiceWorker(true)}>
        Mettre à jour
      </button>
    </div>
  );
}
