// Seul point de contact des écrans avec Firestore : écoutes en direct (cache d'abord) et
// écritures sans attente via ecrire().
import { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase.js';
import { ecrire } from './ecriture.js';

export function useMission() {
  const [etat, setEtat] = useState({ dateDebut: null, chargee: false });
  useEffect(
    () =>
      onSnapshot(
        doc(db, 'parametres', 'mission'),
        { includeMetadataChanges: true },
        (snap) => {
          // Absent du cache seulement : on attend la réponse du serveur.
          if (!snap.exists() && snap.metadata.fromCache) return;
          setEtat({ dateDebut: snap.get('dateDebut') ?? null, chargee: true });
        },
        () => setEtat({ dateDebut: null, chargee: true }),
      ),
    [],
  );
  return etat;
}

export function useListe(nom) {
  const [etat, setEtat] = useState({ elements: [], chargee: false, erreur: false });
  useEffect(
    () =>
      onSnapshot(
        query(collection(db, nom), orderBy('ordre')),
        (snap) =>
          setEtat({ elements: snap.docs.map((d) => ({ id: d.id, ...d.data() })), chargee: true, erreur: false }),
        () => setEtat({ elements: [], chargee: true, erreur: true }),
      ),
    [nom],
  );
  return etat;
}

export function ajouter(nom, champs) {
  const maintenant = serverTimestamp();
  ecrire(setDoc(doc(collection(db, nom)), { ...champs, creeLe: maintenant, modifieLe: maintenant }));
}

export function modifier(nom, id, champs) {
  ecrire(updateDoc(doc(db, nom, id), { ...champs, modifieLe: serverTimestamp() }));
}

export function supprimer(nom, id) {
  ecrire(deleteDoc(doc(db, nom, id)));
}

export function changerDateDebut(dateIso) {
  modifier('parametres', 'mission', { dateDebut: dateIso });
}
