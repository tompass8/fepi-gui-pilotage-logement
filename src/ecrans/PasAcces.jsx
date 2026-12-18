import { useSession } from '../lib/session.jsx';

export default function PasAcces() {
  const { seDeconnecter } = useSession();
  return (
    <main className="page-connexion">
      <div className="carte">
        <h1>Accès pas encore activé</h1>
        <p>Votre compte n'a pas encore accès à l'application. Demandez à Tom de l'activer.</p>
        <button type="button" className="bouton principal" onClick={seDeconnecter}>
          Se déconnecter
        </button>
      </div>
    </main>
  );
}
