import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { annoncer } from '../../lib/annonces.js';
import { ajouter, modifier, useDocument } from '../../lib/donnees.js';
import { formaterNombre, lireMontant } from '../../lib/format.js';
import { ACCES, AVANCEMENTS_PROGRAMME, TYPES_PROGRAMME } from '../../lib/libelles.js';
import { useSession } from '../../lib/session.jsx';
import { erreursProgramme } from '../../lib/validation.js';

// Ordre des champs à l'écran (pour placer le curseur sur la première erreur).
const ORDRE = ['membre', 'nom', 'ville', 'quartier', 'type', 'nbLogements', 'avancement', 'dateLivraison',
  'prixMin', 'prixMax', 'financement', 'contact', 'remarques'];

const VIDE = {
  membre: '', nom: '', ville: '', quartier: '', type: '', nbLogements: '', avancement: '', dateLivraison: '',
  prixMin: '', prixMax: '', financement: '', accesFemmes: false, accesJeunes: false, accesDiaspora: false,
  contact: '', remarques: '',
};

const montantEnTexte = (m) => (m == null ? '' : formaterNombre(m));

function versFormulaire(p) {
  return {
    ...VIDE,
    ...Object.fromEntries(Object.keys(VIDE).map((c) => [c, p[c] ?? VIDE[c]])),
    nbLogements: String(p.nbLogements),
    prixMin: montantEnTexte(p.prixMin),
    prixMax: montantEnTexte(p.prixMax),
    dateLivraison: p.dateLivraison ?? '',
  };
}

function versDonnees(f) {
  const t = (c) => f[c].trim();
  return {
    membre: t('membre'), nom: t('nom'), ville: t('ville'), quartier: t('quartier'),
    type: f.type, avancement: f.avancement,
    nbLogements: Number(f.nbLogements.replace(/\s/g, '')),
    prixMin: lireMontant(f.prixMin), prixMax: lireMontant(f.prixMax),
    dateLivraison: f.dateLivraison || null,
    financement: t('financement'),
    accesFemmes: f.accesFemmes, accesJeunes: f.accesJeunes, accesDiaspora: f.accesDiaspora,
    contact: t('contact'), remarques: t('remarques'),
  };
}

export default function FormulaireProgramme() {
  const { id } = useParams();
  const { estEditrice } = useSession();

  if (!estEditrice) return <Navigate to={id ? `/programmes/${id}` : '/programmes'} replace />;
  if (!id) return <Formulaire />;
  return <Modification id={id} />;
}

function Modification({ id }) {
  const { etat, donnees } = useDocument('programmes', id);
  if (etat === 'chargement') return <p className="a-venir">Chargement…</p>;
  // Introuvable ou illisible : la fiche affiche le bon message.
  if (etat !== 'present') return <Navigate to={`/programmes/${id}`} replace />;
  return <Formulaire programme={donnees} />;
}

function Formulaire({ programme }) {
  const naviguer = useNavigate();
  const { search } = useLocation();
  const [valeurs, setValeurs] = useState(() => (programme ? versFormulaire(programme) : VIDE));
  const [erreurs, setErreurs] = useState({});
  const changer = (champ) => (e) =>
    setValeurs((v) => ({ ...v, [champ]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  // Prix : on remet les séparateurs de milliers en quittant le champ.
  const reformater = (champ) => () =>
    setValeurs((v) => {
      const m = lireMontant(v[champ]);
      return typeof m === 'number' && !Number.isNaN(m) ? { ...v, [champ]: formaterNombre(m) } : v;
    });

  function enregistrer(e) {
    e.preventDefault();
    const trouvees = erreursProgramme(valeurs);
    setErreurs(trouvees);
    const premiere = ORDRE.find((c) => trouvees[c]);
    if (premiere) {
      document.getElementById(`prog-${premiere}`)?.focus();
      return;
    }
    const donnees = versDonnees(valeurs);
    let id = programme?.id;
    if (id) modifier('programmes', id, donnees);
    else id = ajouter('programmes', donnees);
    annoncer('Programme enregistré');
    naviguer({ pathname: `/programmes/${id}`, search });
  }

  const champ = (nom, libelle, props = {}) => (
    <div className="champ">
      <label htmlFor={`prog-${nom}`}>{libelle}</label>
      <input
        id={`prog-${nom}`}
        value={valeurs[nom]}
        onChange={changer(nom)}
        aria-invalid={erreurs[nom] ? true : undefined}
        aria-describedby={erreurs[nom] ? `prog-${nom}-erreur` : undefined}
        {...props}
      />
      {erreurs[nom] && (
        <p id={`prog-${nom}-erreur`} className="erreur-champ">
          {erreurs[nom]}
        </p>
      )}
    </div>
  );

  const liste = (nom, libelle, options) => (
    <div className="champ">
      <label htmlFor={`prog-${nom}`}>{libelle}</label>
      <select
        id={`prog-${nom}`}
        value={valeurs[nom]}
        onChange={changer(nom)}
        aria-invalid={erreurs[nom] ? true : undefined}
        aria-describedby={erreurs[nom] ? `prog-${nom}-erreur` : undefined}
      >
        <option value="">Choisir…</option>
        {Object.entries(options).map(([code, texte]) => (
          <option key={code} value={code}>
            {texte}
          </option>
        ))}
      </select>
      {erreurs[nom] && (
        <p id={`prog-${nom}-erreur`} className="erreur-champ">
          {erreurs[nom]}
        </p>
      )}
    </div>
  );

  const texteLong = (nom, libelle) => (
    <div className="champ">
      <label htmlFor={`prog-${nom}`}>{libelle}</label>
      <textarea
        id={`prog-${nom}`}
        rows={4}
        value={valeurs[nom]}
        onChange={changer(nom)}
        aria-invalid={erreurs[nom] ? true : undefined}
        aria-describedby={erreurs[nom] ? `prog-${nom}-erreur` : undefined}
      />
      {erreurs[nom] && (
        <p id={`prog-${nom}-erreur`} className="erreur-champ">
          {erreurs[nom]}
        </p>
      )}
    </div>
  );

  const retour = programme ? `/programmes/${programme.id}` : '/programmes';

  return (
    <>
      <Link to={{ pathname: retour, search }} className="lien-retour">
        ← Annuler
      </Link>
      <h1>{programme ? 'Modifier le programme' : 'Nouveau programme'}</h1>

      <form className="formulaire-programme" onSubmit={enregistrer} noValidate>
        {Object.keys(erreurs).length > 0 && (
          <p className="message erreur" role="alert">
            Corrigez les champs signalés en rouge.
          </p>
        )}

        <fieldset className="carte bloc">
          <legend>Le programme</legend>
          {champ('membre', 'Entreprise membre')}
          {champ('nom', 'Nom du programme')}
          {champ('ville', 'Ville')}
          {champ('quartier', 'Quartier (facultatif)')}
          {liste('type', 'Type de logements', TYPES_PROGRAMME)}
          {champ('nbLogements', 'Nombre de logements', { inputMode: 'numeric' })}
          {liste('avancement', 'Avancement', AVANCEMENTS_PROGRAMME)}
          {champ('dateLivraison', 'Livraison prévue (facultative)', { type: 'date' })}
        </fieldset>

        <fieldset className="carte bloc">
          <legend>Prix et financement</legend>
          {champ('prixMin', 'Prix minimum en GNF (facultatif)', { inputMode: 'numeric', onBlur: reformater('prixMin') })}
          {champ('prixMax', 'Prix maximum en GNF (facultatif)', { inputMode: 'numeric', onBlur: reformater('prixMax') })}
          {champ('financement', 'Mode de financement (facultatif)')}
        </fieldset>

        <fieldset className="carte bloc">
          <legend>Accès facilité pour</legend>
          {Object.entries(ACCES).map(([nom, texte]) => (
            <label key={nom} className="case">
              <input type="checkbox" checked={valeurs[nom]} onChange={changer(nom)} />
              {texte}
            </label>
          ))}
        </fieldset>

        <fieldset className="carte bloc">
          <legend>Contact et remarques</legend>
          {champ('contact', 'Contact (nom et téléphone, facultatif)')}
          {texteLong('remarques', 'Remarques (facultatives)')}
        </fieldset>

        <div className="actions-formulaire">
          <Link to={{ pathname: retour, search }} className="bouton secondaire bouton-lien">
            Annuler
          </Link>
          <button type="submit" className="bouton principal">
            Enregistrer
          </button>
        </div>
      </form>
    </>
  );
}
