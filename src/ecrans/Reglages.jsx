import { useState } from 'react';
import Dialogue from '../composants/Dialogue.jsx';
import { annoncer } from '../lib/annonces.js';
import { changerDateDebut, supprimerExemples, useExemples, useMission } from '../lib/donnees.js';
import { ecartJours, formaterDate } from '../lib/format.js';
import { ROLES } from '../lib/libelles.js';
import { useSession } from '../lib/session.jsx';
import { validerDate } from '../lib/validation.js';

function BlocMission() {
  const { estEditrice } = useSession();
  const { dateDebut, chargee } = useMission();
  const [nouvelle, setNouvelle] = useState('');
  const [erreur, setErreur] = useState('');
  const [confirmer, setConfirmer] = useState(false);

  if (!chargee) return null;
  if (!dateDebut) return null;

  const ecart = nouvelle ? ecartJours(dateDebut, nouvelle) : 0;
  const jours = Math.abs(ecart) > 1 ? `${Math.abs(ecart)} jours` : `${Math.abs(ecart)} jour`;

  function demander(e) {
    e.preventDefault();
    const probleme = validerDate(nouvelle);
    if (probleme) {
      setErreur(probleme);
      return;
    }
    setErreur('');
    if (nouvelle === dateDebut) return;
    setConfirmer(true);
  }

  function valider() {
    changerDateDebut(nouvelle);
    annoncer('Date de début enregistrée. Les échéances ont été recalculées.');
    setConfirmer(false);
    setNouvelle('');
  }

  return (
    <section className="carte bloc">
      <h2>Mission</h2>
      <p>
        Date de début de mission : <strong>{formaterDate(dateDebut)}</strong>
      </p>
      {estEditrice && (
        <form className="formulaire" onSubmit={demander} noValidate>
          <label htmlFor="date-debut">Nouvelle date de début</label>
          <input id="date-debut" type="date" value={nouvelle} onChange={(e) => setNouvelle(e.target.value)} />
          {erreur && (
            <p className="message erreur" role="alert">
              {erreur}
            </p>
          )}
          <button type="submit" className="bouton secondaire">
            Changer la date
          </button>
        </form>
      )}

      <Dialogue ouvert={confirmer} titre="Changer la date de début ?" onFermer={() => setConfirmer(false)}>
        <p>
          Toutes les échéances seront décalées de {jours} ({ecart > 0 ? 'plus tard' : 'plus tôt'}). Continuer ?
        </p>
        <div className="dialogue-actions">
          <button type="button" className="bouton secondaire" onClick={() => setConfirmer(false)}>
            Annuler
          </button>
          <button type="button" className="bouton principal" onClick={valider}>
            Changer la date
          </button>
        </div>
      </Dialogue>
    </section>
  );
}

function BlocExemples() {
  const { estEditrice } = useSession();
  const ids = useExemples();
  const [confirmer, setConfirmer] = useState(false);

  if (!estEditrice || ids.length === 0) return null;
  const n = ids.length;
  const programmes = n > 1 ? `${n} programmes d'exemple` : "1 programme d'exemple";

  function valider() {
    supprimerExemples(ids);
    annoncer("Les programmes d'exemple ont été supprimés.");
    setConfirmer(false);
  }

  return (
    <section className="carte bloc">
      <h2>Données d'exemple</h2>
      <p>{programmes} {n > 1 ? 'sont affichés' : 'est affiché'} dans l'inventaire pour vous aider à le découvrir.</p>
      <button type="button" className="bouton secondaire" onClick={() => setConfirmer(true)}>
        Supprimer les données d'exemple
      </button>
      <Dialogue ouvert={confirmer} titre={`Supprimer les ${programmes} ?`} onFermer={() => setConfirmer(false)}>
        <p>Vos propres programmes ne seront pas touchés.</p>
        <div className="dialogue-actions">
          <button type="button" className="bouton secondaire" onClick={() => setConfirmer(false)}>
            Annuler
          </button>
          <button type="button" className="bouton danger" onClick={valider}>
            Supprimer
          </button>
        </div>
      </Dialogue>
    </section>
  );
}

export default function Reglages() {
  const { nom, role, seDeconnecter } = useSession();
  const [confirmer, setConfirmer] = useState(false);

  return (
    <>
      <h1>Réglages</h1>

      <BlocMission />
      <BlocExemples />

      <section className="carte bloc">
        <h2>Mon compte</h2>
        <p>
          {nom} · {ROLES[role]}
        </p>
        <button type="button" className="bouton secondaire" onClick={() => setConfirmer(true)}>
          Se déconnecter
        </button>
      </section>

      <Dialogue ouvert={confirmer} titre="Se déconnecter de l'application ?" onFermer={() => setConfirmer(false)}>
        <div className="dialogue-actions">
          <button type="button" className="bouton secondaire" onClick={() => setConfirmer(false)}>
            Annuler
          </button>
          <button type="button" className="bouton danger" onClick={seDeconnecter}>
            Se déconnecter
          </button>
        </div>
      </Dialogue>
    </>
  );
}
