import { ACCES, AVANCEMENTS_PROGRAMME, TYPES_PROGRAMME } from '../../lib/libelles.js';

const CASES = { femmes: ACCES.accesFemmes, jeunes: ACCES.accesJeunes, diaspora: ACCES.accesDiaspora };

function Choix({ id, libelle, valeur, options, onChanger }) {
  return (
    <div className="filtre">
      <label htmlFor={id}>{libelle}</label>
      <select id={id} value={valeur} onChange={(e) => onChanger(e.target.value)}>
        <option value="">Tous</option>
        {options.map(([code, texte]) => (
          <option key={code} value={code}>
            {texte}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function Filtres({ id, filtres, villes, onChanger, onEffacer }) {
  return (
    <section id={id} className="carte bloc filtres" aria-label="Filtres">
      <div className="filtres-grille">
        <Choix
          id="filtre-type"
          libelle="Type"
          valeur={filtres.type}
          options={Object.entries(TYPES_PROGRAMME)}
          onChanger={(type) => onChanger({ type })}
        />
        <Choix
          id="filtre-avancement"
          libelle="Avancement"
          valeur={filtres.avancement}
          options={Object.entries(AVANCEMENTS_PROGRAMME)}
          onChanger={(avancement) => onChanger({ avancement })}
        />
        <Choix
          id="filtre-ville"
          libelle="Ville"
          valeur={filtres.ville}
          options={villes.map((v) => [v, v])}
          onChanger={(ville) => onChanger({ ville })}
        />
      </div>
      <fieldset className="filtres-acces">
        <legend>Accès facilité pour</legend>
        {Object.entries(CASES).map(([cle, texte]) => (
          <label key={cle} className="case">
            <input type="checkbox" checked={filtres[cle]} onChange={(e) => onChanger({ [cle]: e.target.checked })} />
            {texte}
          </label>
        ))}
      </fieldset>
      <button type="button" className="bouton lien-ajout" onClick={onEffacer}>
        Effacer les filtres
      </button>
    </section>
  );
}
