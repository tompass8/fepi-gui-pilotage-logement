# Étape 2 — Feuille de route : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Halimatou voit ses 5 phases avec leurs vraies dates, coche ses tâches (même hors ligne), suit ses jalons,
modifie tâches/jalons/phases, et change la date de début de mission dans les réglages — toutes les échéances suivent.

**Architecture:** Échéances stockées en jours après `parametres/mission.dateDebut` ; les dates affichées sont calculées
(`src/lib/format.js`). Tous les calculs d'avancement dans `src/lib/calculs.js` (pur). Lectures par écouteurs `onSnapshot`
et écritures sans `await` via `src/lib/donnees.js` → `ecrire()` (compte les envois, annonce les échecs). Contenu prérempli
créé une seule fois par `npm run init-donnees` (firebase-admin). Règles Firestore validant chaque champ, testées à l'émulateur.

**Tech Stack:** inchangée depuis l'étape 1 (React 19.3.1, react-router 8.5.5, firebase 13.5.1, firebase-admin 14.7.0,
vitest 5.1.2, @firebase/rules-unit-testing 6.0.0). **Aucune nouvelle dépendance.**

**Spec:** `docs/superpowers/specs/2026-12-18-pilotage-logement-design.md` — §5 (date de début), §6 (règles du hors-ligne),
§7 (modèle `parametres`, `phases`, `taches`, `jalons`, échéances relatives, règles), §8 (calculs), §9.4 et §9.7 (écrans),
§10 (contenu prérempli), §12 étape 2.

## Global Constraints

- Tout en français, sans jargon. Dates affichées « 27 nov. 2026 » ; fuseau **Africa/Conakry** pour « aujourd'hui ».
- Dates sans heure stockées en texte `AAAA-MM-JJ` ; échéances en **entiers de jours** après `dateDebut`.
- **Jamais `await` une écriture Firestore** dans un écran : toujours `ecrire(promesse)` (Task 3).
- Chaque suppression a une confirmation ; chaque action importante un message (`annoncer`).
- Compte `lecture` : aucune case cochable, aucun bouton d'ajout/modification (et les règles refusent de toute façon).
- Cible tactile ≥ 48 px ; tests visuels 360×800 et 1366×768.
- Fichiers JS/JSX en fins de ligne LF (`.gitattributes` existe ; ne pas écrire de fichiers avec Python en mode texte).
- Commits en français, terminés par `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Java 25 sur le PATH pour l'émulateur : `export PATH="/c/Program Files/Eclipse Adoptium/jdk-25.0.5.10002-hotspot/bin:$PATH"`.

## Review Focus

1. **Écriture refusée** (règles, compte `lecture`, donnée invalide) → message « La modification n'a pas pu être enregistrée. Réessayez. », jamais un échec silencieux. Testé : `ecriture.test.js` (Task 3).
2. **Dates de phases modifiées en trou ou chevauchement** → `phaseEnCours` renvoie toujours une phase, jamais `undefined`. Testé : `calculs.test.js` (Task 1).
3. **Minuit à Conakry** (23 h 30 UTC = encore le même jour à Conakry, déjà le lendemain à Paris) → « aujourd'hui » et les retards calculés sur Conakry. Testé : `format.test.js` (Task 1).
4. **`init-donnees` lancé deux fois** → refus, aucun doublon. Contrôle manuel (Task 2, Step 8).
5. **Phase dont la fin précède le début** (formulaire) → message, aucune écriture. Testé : `validation.test.js` (Task 4) + règle (Task 2).

---

## Structure des fichiers

```
src/lib/format.js (+ .test.js)        dates : aujourd'hui Conakry, ajout/écart de jours, affichage
src/lib/calculs.js (+ .test.js)       avancements, jalons atteints, prochain jalon, phase en cours
src/lib/libelles.js                   libellés français des codes (statuts, rôles)
src/lib/annonces.js (+ .test.js)      message temporaire unique (texte + action « Annuler »)
src/lib/ecriture.js (+ .test.js)      ecrire(promesse) = suivreEcriture + annonce d'échec
src/lib/donnees.js                    écouteurs et écritures Firestore (seul fichier qui importe firebase/firestore côté écrans)
src/lib/validation.js (+ .test.js)    validation des formulaires (tâche, jalon, phase, date)
src/composants/Annonce.jsx            affichage du message temporaire
src/composants/Dialogue.jsx           fenêtre <dialog> réutilisable (titre, contenu, fermeture)
src/ecrans/feuille-de-route/FeuilleDeRoute.jsx, CartePhase.jsx, FormulaireTache.jsx, FormulaireJalon.jsx, FormulairePhase.jsx
src/ecrans/Reglages.jsx               + date de début de mission ; confirmation via Dialogue
scripts/admin.js                      firebase-admin branché sur l'émulateur (partagé)
scripts/contenu-initial.js (+ .test.js) phases, tâches, jalons préremplis
scripts/init-donnees.js               crée le contenu une seule fois
tests/regles/outils.js                environnement de test partagé
tests/regles/feuille-de-route.test.js règles des 4 nouvelles collections
```
Supprimés : `src/ecrans/FeuilleDeRoute.jsx` (remplacé par le dossier).

---

### Task 1: Dates et calculs

**Files:**
- Create: `src/lib/format.js`, `src/lib/calculs.js`
- Test: `src/lib/format.test.js`, `src/lib/calculs.test.js`

**Interfaces:**
- Produces:
  - `aujourdhuiConakry(maintenant = new Date()): string` (`AAAA-MM-JJ`, via `Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Conakry' })`)
  - `ajouterJours(dateIso: string, jours: number): string` (arithmétique UTC)
  - `ecartJours(depuisIso: string, jusquaIso: string): number` (entier, `jusqua − depuis`)
  - `formaterDate(dateIso: string): string` (`Intl` `fr-FR`, `day: 'numeric', month: 'short', year: 'numeric'`, `timeZone: 'UTC'`)
  - `avancementPhase(taches, phaseId): number` · `avancementGlobal(taches): number` (entiers 0–100, `Math.round`, 0 si aucune tâche)
  - `jalonsAtteints(jalons): { faits: number, total: number }`
  - `prochainJalon(jalons, aujourdhuiJours): { jalon, joursRestants } | null` (non fait à l'échéance la plus petite ; à égalité, plus petit `ordre` ; `joursRestants` négatif = retard)
  - `phaseEnCours(phases, taches, aujourdhuiJours): phase | null` (`null` seulement si `phases` est vide)

- [ ] **Step 1: Tests `format.test.js`**
  ```js
  expect(ajouterJours('2026-11-27', 30)).toBe('2026-12-27');
  expect(ajouterJours('2026-11-27', 92)).toBe('2027-02-27');
  expect(ajouterJours('2026-11-27', 181)).toBe('2027-05-27');
  expect(ajouterJours('2026-11-27', 365)).toBe('2027-11-27');
  expect(ajouterJours('2026-11-27', -1)).toBe('2026-11-26');
  expect(ecartJours('2026-11-27', '2026-12-18')).toBe(21);
  expect(ecartJours('2026-12-18', '2026-11-27')).toBe(-21);
  expect(formaterDate('2026-11-27')).toBe('27 nov. 2026');
  expect(formaterDate('2027-02-27')).toBe('27 févr. 2027');
  // 23 h 30 UTC : encore le 18 à Conakry (UTC+0) — déjà le 19 à Paris
  expect(aujourdhuiConakry(new Date('2026-12-18T23:30:00Z'))).toBe('2026-12-18');
  expect(aujourdhuiConakry(new Date('2026-12-19T00:10:00Z'))).toBe('2026-12-19');
  ```

- [ ] **Step 2: Tests `calculs.test.js`** — jeux de données :
  `T = [{phaseId:'a',faite:true},{phaseId:'a',faite:false},{phaseId:'a',faite:true},{phaseId:'b',faite:false}]` ;
  phases du préremplissage `P = [{id:'demarrage',ordre:0,debutJours:0,finJours:30},{id:'phase-1',ordre:1,debutJours:0,finJours:92},{id:'phase-2',ordre:2,debutJours:92,finJours:181},{id:'phase-3',ordre:3,debutJours:181,finJours:365},{id:'phase-4',ordre:4,debutJours:300,finJours:365}]`.
  ```js
  expect(avancementPhase(T, 'a')).toBe(67);
  expect(avancementPhase(T, 'zzz')).toBe(0);
  expect(avancementGlobal(T)).toBe(50);
  expect(avancementGlobal([])).toBe(0);
  expect(jalonsAtteints([{statut:'fait'},{statut:'en_cours'},{statut:'pas_commence'}])).toEqual({ faits: 1, total: 3 });
  // prochain jalon : ignore les faits, prend la plus petite échéance, signale le retard
  const J = [{id:'x',statut:'fait',echeanceJours:30,ordre:0},{id:'y',statut:'en_cours',echeanceJours:92,ordre:1},{id:'z',statut:'pas_commence',echeanceJours:181,ordre:2}];
  expect(prochainJalon(J, 21)).toEqual({ jalon: J[1], joursRestants: 71 });
  expect(prochainJalon(J, 100)).toEqual({ jalon: J[1], joursRestants: -8 });
  expect(prochainJalon([J[0]], 21)).toBe(null);
  // phase en cours (spec §8)
  const tachesDemarrageFinies = [{phaseId:'demarrage',faite:true},{phaseId:'phase-1',faite:false}];
  const tachesDemarrageOuvertes = [{phaseId:'demarrage',faite:false},{phaseId:'phase-1',faite:false}];
  expect(phaseEnCours(P, tachesDemarrageOuvertes, 21).id).toBe('demarrage');
  expect(phaseEnCours(P, tachesDemarrageFinies, 21).id).toBe('phase-1');   // exemple de la spec
  expect(phaseEnCours(P, [], -5).id).toBe('demarrage');                    // avant le début
  expect(phaseEnCours(P, [], 400).id).toBe('phase-4');                     // après la fin
  expect(phaseEnCours(P, [{phaseId:'phase-3',faite:false}], 320).id).toBe('phase-3');
  expect(phaseEnCours(P, [{phaseId:'phase-3',faite:true}], 320).id).toBe('phase-4');
  // trou dans les dates : la prochaine phase qui commence
  const trou = [{id:'a',ordre:0,debutJours:0,finJours:10},{id:'b',ordre:1,debutJours:20,finJours:30}];
  expect(phaseEnCours(trou, [], 15).id).toBe('b');
  expect(phaseEnCours([], [], 5)).toBe(null);
  ```

- [ ] **Step 3: Lancer — doivent échouer** · Run: `npm test` · Expected: FAIL (modules introuvables).

- [ ] **Step 4: Implémenter `format.js` et `calculs.js`.**
  `phaseEnCours` : phases triées par `ordre` ; `j < min(debutJours)` → première ; `j > max(finJours)` → dernière ;
  sinon candidates = `debutJours ≤ j ≤ finJours` ; aucune candidate (trou) → première phase dont `debutJours > j` ;
  parmi les candidates, la première ayant au moins une tâche non faite, sinon la dernière candidate.
  (Une phase sans aucune tâche compte comme « terminée » pour ce choix.)

- [ ] **Step 5: Lancer — doivent passer** · Run: `npm test` · Expected: tous PASS.

- [ ] **Step 6: Commit** — `feat: calculs d'avancement et dates au fuseau de Conakry`

---

### Task 2: Règles, contenu initial et script d'initialisation

**Files:**
- Create: `tests/regles/outils.js`, `tests/regles/feuille-de-route.test.js`, `scripts/admin.js`, `scripts/contenu-initial.js`, `scripts/contenu-initial.test.js`, `scripts/init-donnees.js`
- Modify: `tests/regles/acces.test.js` (utilise `outils.js`), `firestore.rules`, `scripts/creer-compte.js` (utilise `admin.js`), `package.json`, `README.md`

**Interfaces:**
- Consumes: fonctions de règles `autorisee()`, `editrice()` (étape 1).
- Produces:
  - `tests/regles/outils.js` : `preparerEnvironnement(): Promise<RulesTestEnvironment>` (projet, règles, fiches `halimatou` éditrice et `lecteur` lecture posées par `remettreAZero(env)`), `remettreAZero(env): Promise<void>`.
  - `scripts/admin.js` : `initialiserAdmin(): { auth, db }` (fixe `FIREBASE_AUTH_EMULATOR_HOST`/`FIRESTORE_EMULATOR_HOST` puis `initializeApp({ projectId: 'demo-pilotage-logement' })`).
  - `scripts/contenu-initial.js` : `export const DATE_DEBUT = '2026-11-27'`, `export const PHASES` (5 × `{ id, ordre, nom, livrable, debutJours, finJours }`), `export const TACHES` (21 × `{ phaseId, libelle, ordre }`), `export const JALONS` (7 × `{ phaseId, libelle, echeanceJours, ordre }`) — valeurs exactes de la spec §10 ; ids de phases `demarrage`, `phase-1` … `phase-4`.
  - Script npm `init-donnees` = `node scripts/init-donnees.js` ; `test` = `vitest run src scripts` ; `test:regles` ajoute `--no-file-parallelism` (deux fichiers partagent l'émulateur).

- [ ] **Step 1: Tests de règles** — `feuille-de-route.test.js` ; `remettreAZero` pose aussi (règles désactivées)
  `parametres/mission = { dateDebut: '2026-11-27' }`, `phases/phase-1 = { ordre:1, nom:'Phase 1', livrable:'L', debutJours:0, finJours:92 }`,
  `taches/t1 = { phaseId:'phase-1', libelle:'Tâche', faite:false, echeanceJours:null, ordre:0, faiteLe:null }`,
  `jalons/j1 = { phaseId:'phase-1', libelle:'Jalon', statut:'pas_commence', echeanceJours:92, ordre:0 }`.
  `editrice = bd('halimatou')`, `lecteur = bd('lecteur')`, `T = serverTimestamp()`.
  ```js
  test('anonyme ne lit pas la feuille de route', () => assertFails(getDoc(doc(anonyme, 'taches/t1'))));
  test('le lecteur lit tout', async () => { for (const c of ['parametres/mission','phases/phase-1','taches/t1','jalons/j1']) await assertSucceeds(getDoc(doc(lecteur, c))); });
  test('le lecteur ne coche rien', () => assertFails(updateDoc(doc(lecteur,'taches/t1'), { faite:true, faiteLe:'2026-12-18', modifieLe:T })));
  test("l'éditrice coche une tâche", () => assertSucceeds(updateDoc(doc(editrice,'taches/t1'), { faite:true, faiteLe:'2026-12-18', modifieLe:T })));
  test("l'éditrice ajoute une tâche valide", () => assertSucceeds(setDoc(doc(editrice,'taches/t2'), { phaseId:'phase-1', libelle:'Nouvelle', faite:false, echeanceJours:40, ordre:1, faiteLe:null, creeLe:T, modifieLe:T })));
  test('tâche au libellé vide refusée', () => assertFails(setDoc(doc(editrice,'taches/t3'), { phaseId:'phase-1', libelle:'', faite:false, echeanceJours:null, ordre:2, faiteLe:null, creeLe:T, modifieLe:T })));
  test('tâche avec champ inconnu refusée', () => assertFails(updateDoc(doc(editrice,'taches/t1'), { pirate:1, modifieLe:T })));
  test('tâche rattachée à une phase inexistante refusée', () => assertFails(setDoc(doc(editrice,'taches/t4'), { phaseId:'nulle-part', libelle:'X', faite:false, echeanceJours:null, ordre:0, faiteLe:null, creeLe:T, modifieLe:T })));
  test("l'éditrice supprime une tâche", () => assertSucceeds(deleteDoc(doc(editrice,'taches/t1'))));
  test('jalon au statut inconnu refusé', () => assertFails(updateDoc(doc(editrice,'jalons/j1'), { statut:'termine', modifieLe:T })));
  test('jalon passé à « fait »', () => assertSucceeds(updateDoc(doc(editrice,'jalons/j1'), { statut:'fait', modifieLe:T })));
  test('échéance de jalon non entière refusée', () => assertFails(updateDoc(doc(editrice,'jalons/j1'), { echeanceJours:'demain', modifieLe:T })));
  test('phase renommée', () => assertSucceeds(updateDoc(doc(editrice,'phases/phase-1'), { nom:'Faire connaissance', modifieLe:T })));
  test('phase finissant avant de commencer refusée', () => assertFails(updateDoc(doc(editrice,'phases/phase-1'), { debutJours:50, finJours:10, modifieLe:T })));
  test('phase : ordre non modifiable', () => assertFails(updateDoc(doc(editrice,'phases/phase-1'), { ordre:9, modifieLe:T })));
  test('aucune phase créée ni supprimée', async () => {
    await assertFails(setDoc(doc(editrice,'phases/phase-9'), { ordre:9, nom:'X', livrable:'', debutJours:0, finJours:1 }));
    await assertFails(deleteDoc(doc(editrice,'phases/phase-1')));
  });
  test('date de début valide acceptée', () => assertSucceeds(updateDoc(doc(editrice,'parametres/mission'), { dateDebut:'2026-12-01', modifieLe:T })));
  test('date de début mal formée refusée', () => assertFails(updateDoc(doc(editrice,'parametres/mission'), { dateDebut:'1er décembre', modifieLe:T })));
  test('modifieLe doit être l\'heure du serveur', () => assertFails(updateDoc(doc(editrice,'jalons/j1'), { statut:'fait', modifieLe:new Date('2020-01-01') })));
  ```
  Refactoriser `acces.test.js` sur `outils.js` sans changer ses 6 tests.

- [ ] **Step 2: Lancer — doivent échouer** · Run: `npm run test:regles` · Expected: les tests « lit tout », « coche », « ajoute », « supprime », « passé à fait », « renommée », « date de début valide » FAIL (collections fermées) ; les 6 tests d'accès PASS.

- [ ] **Step 3: Règles** dans `firestore.rules`, avec des fonctions par collection. Points fixés :
  - lecture : `autorisee()` sur `parametres/{id}`, `phases/{id}`, `taches/{id}`, `jalons/{id}` ;
  - écriture : `editrice()` et, à chaque écriture, `request.resource.data.modifieLe == request.time` ;
  - `parametres/mission` : `update` seulement, clés modifiées ⊆ `['dateDebut','modifieLe']`, `dateDebut` texte qui respecte `^[0-9]{4}-[0-9]{2}-[0-9]{2}$` ;
  - `phases` : `update` seulement, clés modifiées ⊆ `['nom','livrable','debutJours','finJours','modifieLe']`, `nom` texte 1–100, `livrable` texte ≤ 300, `debutJours`/`finJours` entiers (`is int`), `debutJours ≤ finJours` ;
  - `taches` : `create`/`update`/`delete` ; clés ⊆ `['phaseId','libelle','faite','echeanceJours','ordre','faiteLe','creeLe','modifieLe']` et ⊇ `['phaseId','libelle','faite','ordre']` ; `libelle` texte 1–200 ; `faite` booléen ; `echeanceJours` `int` ou `null` ; `ordre` `number` ; `faiteLe` texte ou `null` ; `exists(phases/$(phaseId))` ; à la création `creeLe == request.time` ;
  - `jalons` : même principe ; clés ⊆ `['phaseId','libelle','statut','echeanceJours','ordre','creeLe','modifieLe']` ⊇ `['phaseId','libelle','statut','echeanceJours','ordre']` ; `statut in ['pas_commence','en_cours','fait']` ; `echeanceJours is int`.

- [ ] **Step 4: Lancer — doivent passer** · Run: `npm run test:regles` · Expected: 6 + 19 tests PASS.

- [ ] **Step 5: Test du contenu** — `scripts/contenu-initial.test.js` :
  ```js
  expect(DATE_DEBUT).toBe('2026-11-27');
  expect(PHASES.map((p) => [p.id, p.debutJours, p.finJours])).toEqual([['demarrage',0,30],['phase-1',0,92],['phase-2',92,181],['phase-3',181,365],['phase-4',300,365]]);
  expect(TACHES).toHaveLength(21);
  expect(JALONS.map((j) => j.echeanceJours)).toEqual([30, 92, 181, 300, 330, 365, 365]);
  const ids = new Set(PHASES.map((p) => p.id));
  expect([...TACHES, ...JALONS].every((x) => ids.has(x.phaseId))).toBe(true);
  expect([...TACHES, ...JALONS].every((x) => x.libelle.length > 0 && x.libelle.length <= 200)).toBe(true);
  ```
  Run `npm test` → FAIL ; écrire `contenu-initial.js` (libellés exacts du tableau §10 de la spec ; noms de phases
  « Démarrage », « Phase 1 — Faire connaissance et compter », « Phase 2 — Comprendre le terrain », « Phase 3 — Passer aux projets »,
  « Phase 4 — Signer et faire le bilan » ; livrables repris de la feuille de route de la spec §1/§10) ; Run `npm test` → PASS.

- [ ] **Step 6: `scripts/admin.js` + refactor de `creer-compte.js`** (même comportement, mêmes messages).

- [ ] **Step 7: `scripts/init-donnees.js`** — `--prod` → « Disponible à l'étape 5 » ; si `parametres/mission` existe →
  « Les données sont déjà initialisées : rien n'a été fait. » et code 1 ; sinon un `WriteBatch` : `parametres/mission`,
  les phases (id fixés), tâches (`faite:false, echeanceJours:null, faiteLe:null`) et jalons (`statut:'pas_commence'`),
  `creeLe`/`modifieLe` = `FieldValue.serverTimestamp()` ; affiche « Feuille de route créée : 5 phases, 21 tâches, 7 jalons. ».
  Émulateurs arrêtés → même message que `creer-compte`.

- [ ] **Step 8: Vérifier** — `npm run emulateurs` puis `npm run init-donnees` (message de succès), relancer `npm run init-donnees`
  (refus, code 1) ; interface http://localhost:4000 : 5 phases, 21 tâches, 7 jalons.

- [ ] **Step 9: README** — ajouter `npm run init-donnees` dans « Lancer en local » (une seule fois, après le premier `npm run emulateurs`).

- [ ] **Step 10: Commit** — `feat: règles de la feuille de route et contenu prérempli`

---

### Task 3: Couche données, annonces, dialogue

**Files:**
- Create: `src/lib/annonces.js`, `src/lib/ecriture.js`, `src/lib/donnees.js`, `src/lib/libelles.js`, `src/composants/Annonce.jsx`, `src/composants/Dialogue.jsx`
- Modify: `src/App.jsx` (monte `<Annonce/>`), `src/ecrans/Reglages.jsx` (confirmation via `Dialogue`, `ROLES` depuis `libelles.js`), `src/styles.css`
- Test: `src/lib/annonces.test.js`, `src/lib/ecriture.test.js`

**Interfaces:**
- Consumes: `suivreEcriture` (étape 1, `reseau.js`) ; `db` (`firebase.js`).
- Produces:
  - `annonces.js` : `annoncer(texte: string, options?: { action?: { libelle: string, faire: () => void }, erreur?: boolean }): void` (remplace l'annonce en cours, disparaît après **5000 ms**) ; `fermerAnnonce(): void` ; `annonceCourante(): { id, texte, action?, erreur? } | null` ; `useAnnonce()`.
  - `ecriture.js` : `ecrire(promesse: Promise): void` — `suivreEcriture(promesse).catch(() => annoncer("La modification n'a pas pu être enregistrée. Réessayez.", { erreur: true }))`.
  - `donnees.js` :
    - `useMission(): { dateDebut: string | null, chargee: boolean }`
    - `useListe(nom: 'phases' | 'taches' | 'jalons'): { elements: Array<{ id, ...champs }>, chargee: boolean, erreur: boolean }` (triés par `ordre`)
    - `ajouter(nom, champs): void` (id client, `creeLe`/`modifieLe` = `serverTimestamp()`) · `modifier(nom, id, champs): void` (`modifieLe` ajouté) · `supprimer(nom, id): void` · `changerDateDebut(dateIso): void` — tous via `ecrire`, aucun `await`.
  - `libelles.js` : `STATUTS_JALON = { pas_commence: 'Pas commencé', en_cours: 'En cours', fait: 'Fait' }`, `ROLES = { editrice: 'Éditrice', lecture: 'Lecture seule' }`.
  - `Dialogue.jsx` : `<Dialogue ouvert titre onFermer>{enfants}</Dialogue>` (`<dialog>` natif, `showModal`/`close` selon `ouvert`, Échap → `onFermer`).

- [ ] **Step 1: Tests**
  `annonces.test.js` (`vi.useFakeTimers()`) :
  ```js
  annoncer('Tâche cochée'); expect(annonceCourante().texte).toBe('Tâche cochée');
  annoncer('Jalon modifié'); expect(annonceCourante().texte).toBe('Jalon modifié');           // remplace
  vi.advanceTimersByTime(4999); expect(annonceCourante()).not.toBe(null);
  vi.advanceTimersByTime(1); expect(annonceCourante()).toBe(null);
  annoncer('A'); vi.advanceTimersByTime(3000); annoncer('B'); vi.advanceTimersByTime(2500);
  expect(annonceCourante().texte).toBe('B');                                                 // le minuteur de A n'efface pas B
  annoncer('C'); fermerAnnonce(); expect(annonceCourante()).toBe(null);
  ```
  `ecriture.test.js` :
  ```js
  test('échec : message clair', async () => {
    ecrire(Promise.reject(new Error('permission-denied'))); await new Promise((r) => setTimeout(r, 0));
    expect(annonceCourante()).toMatchObject({ texte: "La modification n'a pas pu être enregistrée. Réessayez.", erreur: true });
  });
  test('succès : aucun message, compteur revenu à 0', async () => {
    fermerAnnonce(); ecrire(Promise.resolve()); await new Promise((r) => setTimeout(r, 0));
    expect(annonceCourante()).toBe(null); expect(nombreEnvoisEnAttente()).toBe(0);
  });
  ```

- [ ] **Step 2: Lancer — doivent échouer** · Run: `npm test` · Expected: FAIL (modules introuvables).

- [ ] **Step 3: Implémenter `annonces.js`, `ecriture.js`** (magasin au module + `useSyncExternalStore`, comme `reseau.js`).

- [ ] **Step 4: Lancer — doivent passer** · Run: `npm test` · Expected: tous PASS.

- [ ] **Step 5: `donnees.js`, `libelles.js`, `Annonce.jsx`, `Dialogue.jsx`** ; `Annonce` : bas d'écran au-dessus de la barre de navigation, `role="status"` (`role="alert"` si `erreur`), bouton d'action ≥ 48 px qui appelle `faire()` puis `fermerAnnonce()`.
  Écouteurs `onSnapshot` d'abord sur le cache (`chargee` vrai dès le premier instantané, même `fromCache`) ; erreur d'écoute → `erreur: true`.
  Refaire la confirmation de déconnexion de `Reglages.jsx` avec `Dialogue` (même texte, mêmes boutons).

- [ ] **Step 6: Vérifier** — `npm run dev` : déconnexion confirmée toujours fonctionnelle ; aucune erreur console.

- [ ] **Step 7: Commit** — `feat: couche données, messages temporaires et fenêtres de dialogue`

---

### Task 4: Écran feuille de route

**Files:**
- Create: `src/lib/validation.js`, `src/ecrans/feuille-de-route/FeuilleDeRoute.jsx`, `CartePhase.jsx`, `FormulaireTache.jsx`, `FormulaireJalon.jsx`, `FormulairePhase.jsx`
- Delete: `src/ecrans/FeuilleDeRoute.jsx`
- Modify: `src/App.jsx` (import), `src/styles.css`
- Test: `src/lib/validation.test.js`

**Interfaces:**
- Consumes: Task 1 (`format.js`, `calculs.js`), Task 3 (`donnees.js`, `annoncer`, `Dialogue`, `STATUTS_JALON`), `useSession().estEditrice`.
- Produces: `validerTache({ libelle }): string | null` · `validerJalon({ libelle, statut, echeance }): string | null` · `validerPhase({ nom, livrable, debut, fin }): string | null` (`debut`/`fin` en `AAAA-MM-JJ`) · `validerDate(texte): string | null`.

- [ ] **Step 1: Tests `validation.test.js`**
  ```js
  expect(validerTache({ libelle: '  ' })).toBe('Écrivez le nom de la tâche.');
  expect(validerTache({ libelle: 'x'.repeat(201) })).toBe('Le nom de la tâche est trop long (200 caractères au plus).');
  expect(validerTache({ libelle: 'Relancer les membres' })).toBe(null);
  expect(validerJalon({ libelle: '', statut: 'fait', echeance: '2027-02-27' })).toBe('Écrivez le nom du jalon.');
  expect(validerJalon({ libelle: 'Inventaire', statut: 'fait', echeance: '' })).toBe("Choisissez la date d'échéance.");
  expect(validerJalon({ libelle: 'Inventaire', statut: 'fait', echeance: '2027-02-27' })).toBe(null);
  expect(validerPhase({ nom: 'Phase 1', livrable: '', debut: '2027-02-27', fin: '2026-11-27' })).toBe('La date de fin doit être après la date de début.');
  expect(validerPhase({ nom: '', livrable: '', debut: '2026-11-27', fin: '2027-02-27' })).toBe('Écrivez le nom de la phase.');
  expect(validerPhase({ nom: 'Phase 1', livrable: 'x'.repeat(301), debut: '2026-11-27', fin: '2027-02-27' })).toBe('Le livrable est trop long (300 caractères au plus).');
  expect(validerPhase({ nom: 'Phase 1', livrable: '', debut: '2026-11-27', fin: '2026-11-27' })).toBe(null);
  expect(validerDate('')).toBe('Choisissez une date.');
  expect(validerDate('2026-02-30')).toBe("Cette date n'existe pas.");
  expect(validerDate('2026-12-01')).toBe(null);
  ```

- [ ] **Step 2: Lancer — doit échouer** · Run: `npm test` · Expected: FAIL.

- [ ] **Step 3: Implémenter `validation.js`.**

- [ ] **Step 4: Lancer — doit passer** · Run: `npm test` · Expected: tous PASS.

- [ ] **Step 5: Écran** — `FeuilleDeRoute` : titre, avancement global (barre + « 42 % des tâches faites »), puis une `CartePhase` par phase
  (`<details>` natif ; la phase en cours `open` au premier affichage et marquée « En cours »). « Chargement… » tant que `useMission`/`useListe` ne sont pas `chargee` ;
  si `dateDebut` est absent : « La feuille de route n'a pas encore été préparée. Demandez à Tom de l'initialiser. ».
  `CartePhase` :
  - en-tête : nom, dates réelles « 27 nov. 2026 → 27 févr. 2027 », barre et % de la phase ;
  - livrable ; bouton « Modifier la phase » (éditrice) ;
  - **Tâches** : case à cocher native agrandie (zone cliquable ≥ 48 px, libellé cliquable) ; cocher → `modifier('taches', id, { faite, faiteLe: aujourdhuiConakry() | null })`
    puis `annoncer('Tâche cochée' | 'Tâche décochée', { action: { libelle: 'Annuler', faire: () => modifier(...état précédent) } })` ;
    échéance affichée si présente, en rouge « en retard » si non faite et dépassée ; bouton « Modifier » par tâche ; « + Ajouter une tâche » (ordre = max + 1).
  - **Jalons** : libellé, pastille de statut (`STATUTS_JALON`, couleurs gris / orange / vert), échéance (rouge « en retard de N jours » si non fait et dépassée) ; bouton « Modifier » ; « + Ajouter un jalon ».
  - Compte `lecture` : cases désactivées, aucun bouton d'ajout/modification.
  Formulaires (dans `Dialogue`) : `FormulaireTache` (libellé, échéance facultative, « Enregistrer », « Supprimer la tâche » → confirmation « Supprimer la tâche « X » ? Cette action est définitive. ») ;
  `FormulaireJalon` (libellé, statut en 3 gros boutons radio, échéance obligatoire, supprimer avec confirmation) ; `FormulairePhase` (nom, livrable, date de début, date de fin).
  Dates des formulaires en `<input type="date">` ; conversion date ↔ jours par `ecartJours(dateDebut, date)` / `ajouterJours(dateDebut, jours)`.
  Erreur de validation affichée en `role="alert"`, rien n'est écrit. Après enregistrement : fermer et `annoncer('Tâche enregistrée' | 'Jalon enregistré' | 'Phase enregistrée' | 'Tâche supprimée' | 'Jalon supprimé')`.

- [ ] **Step 6: Vérifier en vrai** (émulateurs + `init-donnees` + `npm run dev`, compte éditrice) :
  1. Les 5 phases s'affichent avec 27 nov. 2026 → 27 déc. 2026 pour le Démarrage ; Démarrage ouvert et marqué « En cours ».
  2. Cocher une tâche → coche immédiate, % mis à jour, annonce « Tâche cochée — Annuler » ; « Annuler » la décoche.
  3. Hors ligne (Playwright `setOffline(true)`) : cocher une tâche → coche immédiate + bandeau hors ligne ; recharger hors ligne → la coche est toujours là ; repasser en ligne → bandeau « Envoi… » puis « Tout est à jour » ; l'interface http://localhost:4000 montre `faite: true`.
  4. Ajouter, modifier, supprimer une tâche et un jalon ; passer un jalon à « Fait » ; phase avec fin avant début → message, rien d'écrit.
  5. Compte `lecture` (créé avec `creer-compte --role lecture`) : aucune case active, aucun bouton.
  Captures 360×800 et 1366×768.

- [ ] **Step 7: Commit** — `feat: écran feuille de route (phases, tâches, jalons)`

---

### Task 5: Date de début dans les réglages, et passage à Tom

**Files:**
- Modify: `src/ecrans/Reglages.jsx`, `src/styles.css`, `README.md`

**Interfaces:**
- Consumes: `useMission`, `changerDateDebut`, `ecartJours`, `formaterDate`, `validerDate`, `Dialogue`, `annoncer`, `useSession().estEditrice`.

- [ ] **Step 1: Bloc « Mission »** dans Réglages : « Date de début de mission : 27 nov. 2026 » ; pour l'éditrice, `<input type="date">` + bouton « Changer la date ».
  Date invalide → message de `validerDate`. Date identique → rien. Sinon confirmation `Dialogue` :
  « Toutes les échéances seront décalées de N jours (plus tôt | plus tard). Continuer ? » (N = `|ecartJours(ancienne, nouvelle)|`) →
  « Changer la date » → `changerDateDebut(nouvelle)` + `annoncer('Date de début enregistrée. Les échéances ont été recalculées.')`.

- [ ] **Step 2: Vérifier en vrai** — passer la date au 2026-12-01 : la confirmation annonce « décalées de 4 jours (plus tard) » ; la feuille de route affiche
  Démarrage 1 déc. 2026 → 31 déc. 2026 et les échéances de jalons décalées de 4 jours ; remettre 2026-11-27.

- [ ] **Step 3: Vérification de l'étape** — `npm test`, `npm run test:regles`, `npm run build` sans erreur ; noter la taille gzip du JS principal (cible < 300 Ko).

- [ ] **Step 4: README** — section « Première utilisation en local » : `npm run emulateurs`, `npm run init-donnees`, `npm run creer-compte …`, `npm run dev`.

- [ ] **Step 5: Commit** — `feat: date de début de mission modifiable dans les réglages`

- [ ] **Step 6: Message à Tom** : ce qui a été fait, comment le vérifier (commandes « 🟨 À TAPER »), décisions prises.
