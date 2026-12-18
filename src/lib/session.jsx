import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebase.js';
import { etatSession } from './etatSession.js';
import { messageErreur } from './messages.js';
import { useEtatReseau } from './reseau.js';

const SessionContext = createContext(null);

function enErreurFrancaise(erreur) {
  return new Error(messageErreur(erreur?.code));
}

export function SessionProvider({ children }) {
  const [utilisateur, setUtilisateur] = useState(undefined);
  const [profil, setProfil] = useState(undefined);

  useEffect(() => onAuthStateChanged(auth, setUtilisateur), []);

  useEffect(() => {
    setProfil(undefined);
    if (!utilisateur) return undefined;
    return onSnapshot(
      doc(db, 'utilisateurs', utilisateur.uid),
      { includeMetadataChanges: true },
      (snap) =>
        setProfil({
          existe: snap.exists(),
          depuisCache: snap.metadata.fromCache,
          nom: snap.get('nom') ?? null,
          role: snap.get('role') ?? null,
        }),
      // Lecture refusée par les règles = le compte n'a pas (ou plus) de fiche.
      () => setProfil({ existe: false, depuisCache: false }),
    );
  }, [utilisateur]);

  const horsLigne = useEtatReseau() === 'hors_ligne';
  const etat = etatSession({ utilisateur, profil, horsLigne });
  const connectee = etat === 'connectee';

  const valeur = {
    etat,
    nom: connectee ? profil.nom : null,
    role: connectee ? profil.role : null,
    estEditrice: connectee && profil.role === 'editrice',
    async seConnecter(email, motDePasse) {
      try {
        await signInWithEmailAndPassword(auth, email.trim(), motDePasse);
      } catch (e) {
        throw enErreurFrancaise(e);
      }
    },
    seDeconnecter: () => signOut(auth),
    async envoyerReinitialisation(email) {
      try {
        await sendPasswordResetEmail(auth, email.trim());
      } catch (e) {
        throw enErreurFrancaise(e);
      }
    },
  };

  return <SessionContext.Provider value={valeur}>{children}</SessionContext.Provider>;
}

export function useSession() {
  return useContext(SessionContext);
}
