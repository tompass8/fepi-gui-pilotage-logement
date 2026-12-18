import { useSession } from '../lib/session.jsx';

export default function AttenteReseau() {
  const { seDeconnecter } = useSession();
  return (
    <main className="page-connexion">
      <div className="carte">
        <h1>Pas de connexion internet</h1>
        <p>
          La première ouverture sur cet appareil demande internet. L'application s'ouvrira toute seule dès que
          le réseau reviendra.
        </p>
        <button type="button" className="bouton secondaire" onClick={seDeconnecter}>
          Se déconnecter
        </button>
      </div>
    </main>
  );
}
