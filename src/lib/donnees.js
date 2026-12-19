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
  where,
} from 'firebase/firestore';
import { db } from '../firebase.js';
import { ecrire } from './ecriture.js';
import { etatDocument } from './etatDocument.js';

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

export function useListe(nom, tri = 'ordre') {
  const [etat, setEtat] = useState({ elements: [], chargee: false, erreur: false });
  useEffect(
    () =>
      onSnapshot(
        query(collection(db, nom), orderBy(tri)),
        (snap) =>
          setEtat({ elements: snap.docs.map((d) => ({ id: d.id, ...d.data() })), chargee: true, erreur: false }),
        () => setEtat({ elements: [], chargee: true, erreur: true }),
      ),
    [nom, tri],
  );
  return etat;
}

// Un seul document, lu en direct (cache d'abord). Renvoie { etat, donnees }.
export function useDocument(nom, id) {
  const [lecture, setLecture] = useState(undefined);
  useEffect(() => {
    setLecture(undefined);
    return onSnapshot(
      doc(db, nom, id),
      { includeMetadataChanges: true },
      (snap) =>
        setLecture({
          existe: snap.exists(),
          depuisCache: snap.metadata.fromCache,
          donnees: snap.exists() ? { id: snap.id, ...snap.data() } : null,
        }),
      () => setLecture({ erreur: true }),
    );
  }, [nom, id]);
  return { etat: etatDocument(lecture), donnees: lecture?.donnees ?? null };
}

// Renvoie l'identifiant du nouveau document (créé tout de suite, même hors ligne).
export function ajouter(nom, champs) {
  const maintenant = serverTimestamp();
  const reference = doc(collection(db, nom));
  ecrire(setDoc(reference, { ...champs, creeLe: maintenant, modifieLe: maintenant }));
  return reference.id;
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

// ---------- Programmes d'exemple ----------

const requeteExemples = () => query(collection(db, 'programmes'), where('exemple', '==', true));

export function useExemples() {
  const [ids, setIds] = useState([]);
  useEffect(
    () =>
      onSnapshot(
        requeteExemples(),
        (snap) => setIds(snap.docs.map((d) => d.id)),
        () => setIds([]),
      ),
    [],
  );
  return ids;
}

export function supprimerExemples(ids) {
  for (const id of ids) supprimer('programmes', id);
}
