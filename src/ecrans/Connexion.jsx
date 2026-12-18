import { useState } from 'react';
import { useSession } from '../lib/session.jsx';

export default function Connexion() {
  const { seConnecter, envoyerReinitialisation } = useSession();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [afficher, setAfficher] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  const [info, setInfo] = useState('');

  async function connecter(e) {
    e.preventDefault();
    setErreur('');
    setInfo('');
    setEnvoi(true);
    try {
      await seConnecter(email, motDePasse);
    } catch (err) {
      setErreur(err.message);
      setEnvoi(false);
    }
  }

  async function motDePasseOublie() {
    setErreur('');
    setInfo('');
    if (!email.trim()) {
      setErreur("Saisissez d'abord votre adresse email.");
      return;
    }
    try {
      await envoyerReinitialisation(email);
      setInfo('Si un compte existe pour cette adresse, un email vient de vous être envoyé.');
    } catch (err) {
      setErreur(err.message);
    }
  }

  return (
    <main className="page-connexion">
      <form className="carte formulaire" onSubmit={connecter} noValidate>
        <h1>Logement FEPI-GUI</h1>
        <p className="sous-titre">Suivi de la mission Logement</p>

        <label htmlFor="email">Adresse email</label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="mot-de-passe">Mot de passe</label>
        <div className="champ-avec-bouton">
          <input
            id="mot-de-passe"
            type={afficher ? 'text' : 'password'}
            autoComplete="current-password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            required
          />
          <button type="button" className="bouton secondaire" onClick={() => setAfficher(!afficher)}>
            {afficher ? 'Masquer' : 'Afficher'}
          </button>
        </div>

        {erreur && (
          <p className="message erreur" role="alert">
            {erreur}
          </p>
        )}
        {info && (
          <p className="message info" role="status">
            {info}
          </p>
        )}

        <button type="submit" className="bouton principal" disabled={envoi}>
          {envoi ? 'Connexion…' : 'Se connecter'}
        </button>
        <button type="button" className="lien" onClick={motDePasseOublie}>
          Mot de passe oublié ?
        </button>
      </form>
    </main>
  );
}
