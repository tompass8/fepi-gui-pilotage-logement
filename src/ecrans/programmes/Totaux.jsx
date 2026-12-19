import { formaterNombre } from '../../lib/format.js';
import { TYPES_PROGRAMME } from '../../lib/libelles.js';

const pluriel = (n, un, plusieurs) => `${formaterNombre(n)} ${n > 1 ? plusieurs : un}`;

export default function Totaux({ totaux, filtre }) {
  return (
    <section className="carte bloc totaux" aria-label="Totaux">
      <p className="totaux-principal">
        {pluriel(totaux.programmes, 'programme', 'programmes')} ·{' '}
        {pluriel(totaux.logements, 'logement', 'logements')} ·{' '}
        {pluriel(totaux.logementsLivres, 'livré', 'livrés')}
      </p>
      {filtre && <p className="a-venir">Totaux de la sélection affichée.</p>}
      <details className="totaux-details">
        <summary>Répartition par type</summary>
        <ul className="totaux-types">
          {Object.entries(TYPES_PROGRAMME).map(([code, texte]) => (
            <li key={code}>
              <strong>{texte}</strong>
              <span>
                {pluriel(totaux.parType[code].programmes, 'programme', 'programmes')} ·{' '}
                {pluriel(totaux.parType[code].logements, 'logement', 'logements')}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
