import { useRegisterSW } from 'virtual:pwa-register/react';

export default function MiseAJour() {
  const {
    needRefresh: [nouvelleVersion],
    updateServiceWorker,
  } = useRegisterSW();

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
