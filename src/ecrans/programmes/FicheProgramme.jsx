import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import Dialogue from '../../composants/Dialogue.jsx';
import { annoncer } from '../../lib/annonces.js';
import { supprimer, useDocument } from '../../lib/donnees.js';
import { formaterDate, formaterNombre } from '../../lib/format.js';
import { ACCES, AVANCEMENTS_PROGRAMME, TYPES_PROGRAMME } from '../../lib/libelles.js';
import { useSession } from '../../lib/session.jsx';
import { lieu, prixAffiche } from './CarteProgramme.jsx';

function Ligne({ titre, children }) {
  return (
    <div className="fiche-ligne">
      <dt>{titre}</dt>
      <dd>{children || '—'}</dd>
    </div>
  );
}

export default function FicheProgramme() {
  const { id } = useParams();
  const { search } = useLocation();
  const naviguer = useNavigate();
  const { estEditrice } = useSession();
  const { etat, donnees: p } = useDocument('programmes', id);
  const [confirmer, setConfirmer] = useState(false);

  const retour = (
    <Link to={{ pathname: '/programmes', search }} className="lien-retour">
      ← Retour à l'inventaire
    </Link>
  );

  if (etat === 'chargement') return <p className="a-venir">Chargement…</p>;
  if (etat === 'erreur') {
    return (
      <>
        {retour}
        <p className="message erreur">Impossible d'afficher ce programme. Réessayez plus tard.</p>
      </>
    );
  }
  if (etat === 'introuvable') {
    return (
      <>
        {retour}
        <h1>Programme introuvable</h1>
        <p>Ce programme n'existe plus. Il a peut-être été supprimé depuis un autre appareil.</p>
      </>
    );
  }

  function effacer() {
    supprimer('programmes', p.id);
    annoncer('Programme supprimé');
    naviguer({ pathname: '/programmes', search });
  }

  const acces = Object.entries(ACCES)
    .filter(([champ]) => p[champ])
    .map(([, texte]) => texte);

  return (
    <>
      {retour}
      <h1>
        {p.nom}
        {p.exemple && <span className="pastille exemple">Exemple</span>}
      </h1>
      <p className="sous-titre">{p.membre}</p>

      {estEditrice && (
        <div className="actions-fiche">
          <Link to={{ pathname: `/programmes/${p.id}/modifier`, search }} className="bouton principal bouton-lien">
            Modifier
          </Link>
          <button type="button" className="bouton secondaire" onClick={() => setConfirmer(true)}>
            Supprimer
          </button>
        </div>
      )}

      <section className="carte bloc">
        <h2>Le programme</h2>
        <dl className="fiche">
          <Ligne titre="Lieu">{lieu(p)}</Ligne>
          <Ligne titre="Type">{TYPES_PROGRAMME[p.type]}</Ligne>
          <Ligne titre="Logements">{formaterNombre(p.nbLogements)}</Ligne>
          <Ligne titre="Avancement">{AVANCEMENTS_PROGRAMME[p.avancement]}</Ligne>
          <Ligne titre="Livraison prévue">{p.dateLivraison && formaterDate(p.dateLivraison)}</Ligne>
        </dl>
      </section>

      <section className="carte bloc">
        <h2>Prix et financement</h2>
        <dl className="fiche">
          <Ligne titre="Prix">{prixAffiche(p)}</Ligne>
          <Ligne titre="Financement">{p.financement}</Ligne>
        </dl>
      </section>

      <section className="carte bloc">
        <h2>Accès facilité</h2>
        <p>{acces.length ? acces.join(', ') : 'Aucun accès particulier'}</p>
      </section>

      <section className="carte bloc">
        <h2>Contact et remarques</h2>
        <dl className="fiche">
          <Ligne titre="Contact">{p.contact}</Ligne>
          <Ligne titre="Remarques">{p.remarques && <span className="texte-long">{p.remarques}</span>}</Ligne>
        </dl>
      </section>

      <Dialogue ouvert={confirmer} titre="Supprimer ce programme ?" onFermer={() => setConfirmer(false)}>
        <p>Supprimer le programme « {p.nom} » ? Cette action est définitive.</p>
        <div className="dialogue-actions">
          <button type="button" className="bouton secondaire" onClick={() => setConfirmer(false)}>
            Annuler
          </button>
          <button type="button" className="bouton danger" onClick={effacer}>
            Supprimer
          </button>
        </div>
      </Dialogue>
    </>
  );
}
