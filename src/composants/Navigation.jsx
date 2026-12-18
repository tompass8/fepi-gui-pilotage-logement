import { NavLink } from 'react-router';
import { Building2, House, Route, Settings } from 'lucide-react';

const LIENS = [
  { vers: '/', libelle: 'Accueil', Icone: House },
  { vers: '/feuille-de-route', libelle: 'Feuille de route', Icone: Route },
  { vers: '/programmes', libelle: 'Programmes', Icone: Building2 },
  { vers: '/reglages', libelle: 'Réglages', Icone: Settings },
];

export default function Navigation() {
  return (
    <nav className="navigation" aria-label="Menu principal">
      <p className="navigation-titre">Logement FEPI-GUI</p>
      <ul>
        {LIENS.map(({ vers, libelle, Icone }) => (
          <li key={vers}>
            <NavLink to={vers} end={vers === '/'}>
              <Icone aria-hidden="true" size={24} />
              <span>{libelle}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
