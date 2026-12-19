import { Link, useNavigate } from 'react-router';
import { formaterGNF, formaterNombre } from '../../lib/format.js';
import { AVANCEMENTS_PROGRAMME, TYPES_PROGRAMME } from '../../lib/libelles.js';

export function prixAffiche(p) {
  if (p.prixMin != null && p.prixMax != null) {
    return p.prixMin === p.prixMax ? formaterGNF(p.prixMin) : `${formaterNombre(p.prixMin)} à ${formaterGNF(p.prixMax)}`;
  }
  if (p.prixMin != null) return `À partir de ${formaterGNF(p.prixMin)}`;
  if (p.prixMax != null) return `Jusqu'à ${formaterGNF(p.prixMax)}`;
  return 'Prix non renseigné';
}

export const lieu = (p) => (p.quartier ? `${p.ville} — ${p.quartier}` : p.ville);

const logements = (n) => `${formaterNombre(n)} ${n > 1 ? 'logements' : 'logement'}`;

export default function CarteProgramme({ programme: p, recherche }) {
  return (
    <Link to={{ pathname: `/programmes/${p.id}`, search: recherche }} className="carte carte-programme">
      <span className="carte-programme-titre">
        {p.nom}
        {p.exemple && <span className="pastille exemple">Exemple</span>}
      </span>
      <span className="carte-programme-membre">{p.membre}</span>
      <span>{lieu(p)}</span>
      <span>
        <span className={`pastille type-${p.type}`}>{TYPES_PROGRAMME[p.type]}</span>
        <span className={`pastille avancement-${p.avancement}`}>{AVANCEMENTS_PROGRAMME[p.avancement]}</span>
      </span>
      <span className="carte-programme-chiffres">
        <strong>{logements(p.nbLogements)}</strong> · {prixAffiche(p)}
      </span>
    </Link>
  );
}

export function LigneProgramme({ programme: p, recherche }) {
  const naviguer = useNavigate();
  const cible = { pathname: `/programmes/${p.id}`, search: recherche };
  return (
    <tr onClick={() => naviguer(cible)}>
      <td>
        <Link to={cible} onClick={(e) => e.stopPropagation()}>
          {p.nom}
        </Link>
        {p.exemple && <span className="pastille exemple">Exemple</span>}
      </td>
      <td>{p.membre}</td>
      <td>{lieu(p)}</td>
      <td>{TYPES_PROGRAMME[p.type]}</td>
      <td className="nombre">{formaterNombre(p.nbLogements)}</td>
      <td>{prixAffiche(p)}</td>
      <td>
        <span className={`pastille avancement-${p.avancement}`}>{AVANCEMENTS_PROGRAMME[p.avancement]}</span>
      </td>
    </tr>
  );
}
