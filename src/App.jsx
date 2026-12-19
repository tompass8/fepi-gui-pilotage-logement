import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { useSession } from './lib/session.jsx';
import Navigation from './composants/Navigation.jsx';
import Bandeau from './composants/Bandeau.jsx';
import MiseAJour from './composants/MiseAJour.jsx';
import Annonce from './composants/Annonce.jsx';
import Connexion from './ecrans/Connexion.jsx';
import PasAcces from './ecrans/PasAcces.jsx';
import AttenteReseau from './ecrans/AttenteReseau.jsx';
import Accueil from './ecrans/Accueil.jsx';
import FeuilleDeRoute from './ecrans/feuille-de-route/FeuilleDeRoute.jsx';
import Programmes from './ecrans/programmes/Programmes.jsx';
import FicheProgramme from './ecrans/programmes/FicheProgramme.jsx';
import FormulaireProgramme from './ecrans/programmes/FormulaireProgramme.jsx';
import Reglages from './ecrans/Reglages.jsx';

function Ecrans() {
  const { etat } = useSession();

  if (etat === 'chargement') return <p className="chargement">Chargement…</p>;
  if (etat === 'deconnectee') return <Connexion />;
  if (etat === 'sans_acces') return <PasAcces />;
  if (etat === 'attente_reseau') return <AttenteReseau />;
  return (
    <div className="mise-en-page">
      <Navigation />
      <main className="contenu">
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/feuille-de-route" element={<FeuilleDeRoute />} />
          <Route path="/programmes" element={<Programmes />} />
          <Route path="/programmes/nouveau" element={<FormulaireProgramme />} />
          <Route path="/programmes/:id" element={<FicheProgramme />} />
          <Route path="/programmes/:id/modifier" element={<FormulaireProgramme />} />
          <Route path="/reglages" element={<Reglages />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Bandeau />
      <MiseAJour />
      <Annonce />
      <Ecrans />
    </BrowserRouter>
  );
}
