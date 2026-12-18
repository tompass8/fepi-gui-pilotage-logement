import { useSession } from './lib/session.jsx';
import Connexion from './ecrans/Connexion.jsx';
import PasAcces from './ecrans/PasAcces.jsx';

export default function App() {
  const { etat, nom } = useSession();

  if (etat === 'chargement') return <p className="chargement">Chargement…</p>;
  if (etat === 'deconnectee') return <Connexion />;
  if (etat === 'sans_acces') return <PasAcces />;
  return (
    <main className="contenu">
      <h1>Bonjour {nom}</h1>
    </main>
  );
}
