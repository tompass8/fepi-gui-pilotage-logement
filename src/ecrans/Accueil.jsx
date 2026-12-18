import { useSession } from '../lib/session.jsx';

export default function Accueil() {
  const { nom } = useSession();
  return (
    <>
      <h1>Bonjour {nom}</h1>
      <p className="a-venir">Votre tableau de bord arrive à une prochaine étape.</p>
    </>
  );
}
