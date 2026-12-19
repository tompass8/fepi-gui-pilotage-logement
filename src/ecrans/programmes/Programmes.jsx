import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Plus, SlidersHorizontal } from 'lucide-react';
import { filtrerProgrammes, totauxInventaire, villesConnues } from '../../lib/calculs.js';
import { useListe } from '../../lib/donnees.js';
import { useSession } from '../../lib/session.jsx';
import CarteProgramme, { LigneProgramme } from './CarteProgramme.jsx';
import Filtres from './Filtres.jsx';
import { FILTRES_VIDES, lireFiltres, nombreFiltres, versParams } from './filtres.js';
import Totaux from './Totaux.jsx';

export default function Programmes() {
  const { estEditrice } = useSession();
  const { elements, chargee, erreur } = useListe('programmes', 'nom');
  const [params, setParams] = useSearchParams();
  const filtres = lireFiltres(params);
  const actifs = nombreFiltres(filtres);
  const [panneau, setPanneau] = useState(actifs > 0);

  const changer = (modifs) => setParams(versParams({ ...filtres, ...modifs }), { replace: true });
  const effacer = () => setParams(versParams(FILTRES_VIDES), { replace: true });

  const visibles = filtrerProgrammes(elements, filtres);
  const recherche = params.toString() ? `?${params}` : '';

  return (
    <>
      <div className="entete-page">
        <h1>Programmes</h1>
        {estEditrice && (
          <Link to="/programmes/nouveau" className="bouton principal bouton-lien">
            <Plus aria-hidden="true" size={20} /> Ajouter un programme
          </Link>
        )}
      </div>

      {!chargee && <p className="a-venir">Chargement…</p>}
      {chargee && erreur && (
        <p className="message erreur">Impossible d'afficher l'inventaire. Réessayez plus tard.</p>
      )}

      {chargee && !erreur && elements.length === 0 && (
        <section className="carte bloc">
          <p>Aucun programme pour l'instant.</p>
          {estEditrice && <p>Touchez « Ajouter un programme » pour enregistrer le premier.</p>}
        </section>
      )}

      {chargee && !erreur && elements.length > 0 && (
        <>
          <label htmlFor="recherche" className="etiquette-recherche">
            Rechercher un membre, un programme, une ville ou un quartier
          </label>
          <div className="barre-recherche">

            <input
              id="recherche"
              type="search"
              placeholder="Rechercher…"
              value={filtres.recherche}
              onChange={(e) => changer({ recherche: e.target.value })}
            />
            <button
              type="button"
              className="bouton secondaire"
              aria-expanded={panneau}
              aria-controls="panneau-filtres"
              onClick={() => setPanneau(!panneau)}
            >
              <SlidersHorizontal aria-hidden="true" size={20} /> Filtres{actifs > 0 && ` (${actifs})`}
            </button>
          </div>

          {panneau && (
            <Filtres
              id="panneau-filtres"
              filtres={filtres}
              villes={villesConnues(elements)}
              onChanger={changer}
              onEffacer={effacer}
            />
          )}

          <Totaux totaux={totauxInventaire(visibles)} filtre={visibles.length !== elements.length} />

          {visibles.length === 0 ? (
            <section className="carte bloc">
              <p>Aucun programme ne correspond à votre recherche.</p>
              <button type="button" className="bouton secondaire" onClick={effacer}>
                Effacer la recherche et les filtres
              </button>
            </section>
          ) : (
            <>
              <ul className="grille-programmes">
                {visibles.map((p) => (
                  <li key={p.id}>
                    <CarteProgramme programme={p} recherche={recherche} />
                  </li>
                ))}
              </ul>
              <table className="tableau-programmes">
                <thead>
                  <tr>
                    <th scope="col">Programme</th>
                    <th scope="col">Membre</th>
                    <th scope="col">Ville</th>
                    <th scope="col">Type</th>
                    <th scope="col">Logements</th>
                    <th scope="col">Prix</th>
                    <th scope="col">Avancement</th>
                  </tr>
                </thead>
                <tbody>
                  {visibles.map((p) => (
                    <LigneProgramme key={p.id} programme={p} recherche={recherche} />
                  ))}
                </tbody>
              </table>
            </>
          )}
        </>
      )}
    </>
  );
}
