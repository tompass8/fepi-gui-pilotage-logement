# Étape 1 — Socle : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Une PWA React qui s'installe, s'ouvre hors ligne, connecte Halimatou par email + mot de passe
(émulateurs Firebase en local), affiche la navigation des 4 écrans (vides pour l'instant) et
un bandeau d'état réseau ; règles de sécurité d'accès testées.

**Architecture:** Appli Vite + React statique. Firebase (Auth + Firestore avec cache persistant
IndexedDB) branché sur les émulateurs locaux via le projet de démonstration `demo-pilotage-logement`
(aucun compte Firebase nécessaire avant l'étape 5). Service worker généré par vite-plugin-pwa.
La logique testable (états de session, messages d'erreur, état réseau, stockage) vit dans des
fonctions pures sous `src/lib/`.

**Tech Stack:** Node 26, Vite 8.4.4, React 19.3.1, react-router 8.5.5, firebase 13.5.1,
firebase-tools 16.0.1, firebase-admin 14.7.0, vite-plugin-pwa 2.0.0, workbox-window 7.4.1,
@vite-pwa/assets-generator 2.0.0, @vitejs/plugin-react 6.3.1, vitest 5.1.2, jsdom 31.3.0,
@firebase/rules-unit-testing 6.0.0, lucide-react 1.94.0. JavaScript (pas TypeScript).

**Spec:** `docs/superpowers/specs/2026-12-18-pilotage-logement-design.md` (sections 3, 6, 7 « Règles de sécurité », 9, 12 étape 1)

## Global Constraints

- Toute l'interface en français, sans jargon technique (jamais « synchronisation », « cache », codes d'erreur).
- Versions **exactes** dans `package.json` (aucun `^` ni `~`) ; `npm install --save-exact`.
- Mobile d'abord : référence 360×800 ; PC 1366×768. Bascule barre du bas → barre latérale à **900 px**.
- Cible tactile ≥ **48 px**, texte de base **18 px**, contraste AA. Police système (`system-ui, "Segoe UI", Roboto, sans-serif`) : aucune police téléchargée.
- Fuseau **Africa/Conakry** (non utilisé à cette étape, mais aucun code ne doit supposer le fuseau local).
- Ne jamais `await` une écriture Firestore pour mettre à jour l'écran (spec §6).
- Projet Firebase local : `demo-pilotage-logement` ; émulateurs Auth **9099**, Firestore **8080**, interface **4000**.
- Aucun secret commité : `.gitignore` couvre `cle-service*.json`, `.env*.local`, `.emulateurs/`, `sauvegarde*.json`.
- Commits : message en français, préfixe `feat:`/`test:`/`chore:`, terminé par
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Prérequis machine : **Java 25** (la machine a Java 17 → Tom installe Temurin 21, voir Task 1 Step 1).

## Review Focus

1. **Compte connecté sans fiche `utilisateurs`** → écran « pas d'accès », jamais un écran blanc ou un chargement infini. Testé : `etatSession` (Task 2).
2. **Première connexion sans réseau** → message clair « La première connexion demande internet… ». Testé : `messageErreur('auth/network-request-failed')` (Task 2).
3. **Ouverture hors ligne d'un appareil déjà connecté** → l'appli s'ouvre connectée (profil lu depuis le cache), pas renvoyée à la connexion. Testé : `etatSession` avec profil en cache (Task 2) + contrôle manuel hors ligne (Task 4).
4. **Mot de passe faux répété** → message « Trop d'essais… » et non une erreur brute. Testé : `messageErreur('auth/too-many-requests')` (Task 2).
5. **Nouvelle version déployée pendant l'utilisation** → bandeau « Une nouvelle version est disponible — Mettre à jour », pas d'ancienne version figée. Contrôle manuel (Task 4, Step 7).

---

## Structure des fichiers

```
pilotage-logement/
  package.json, index.html, vite.config.js, .gitignore, README.md
  .env.development                 config Firebase de démo + VITE_EMULATEURS=1 (commité, rien de secret)
  firebase.json, .firebaserc, firestore.rules, firestore.indexes.json
  scripts/emulateurs.js            démarre les émulateurs en gardant les données entre deux lancements
  scripts/creer-compte.js          crée un compte + sa fiche utilisateurs (émulateur ; --prod à l'étape 5)
  tests/regles/acces.test.js       tests des règles de sécurité (émulateur)
  public/icone.svg                 source des icônes ; PNG générés par `npm run icones`
  src/main.jsx                     montage React, enregistrement du service worker, stockage persistant
  src/App.jsx                      routes + garde de session
  src/firebase.js                  app, auth, db (cache persistant), émulateurs
  src/styles.css                   variables (couleurs, tailles), mise en page responsive
  src/lib/messages.js (+ .test.js) codes d'erreur Firebase → phrases françaises
  src/lib/etatSession.js (+ .test.js) état de session dérivé, fonction pure
  src/lib/session.jsx               contexte de session (Firebase)
  src/lib/reseau.js (+ .test.js)   état réseau / envois en attente
  src/lib/stockage.js (+ .test.js) demande de stockage persistant
  src/composants/Navigation.jsx, Bandeau.jsx, MiseAJour.jsx
  src/ecrans/Connexion.jsx, PasAcces.jsx, Accueil.jsx, FeuilleDeRoute.jsx, Programmes.jsx, Reglages.jsx
```

---

### Task 1: Projet, émulateurs et règles d'accès

**Files:**
- Create: `package.json`, `.gitignore`, `firebase.json`, `.firebaserc`, `firestore.rules`, `firestore.indexes.json`, `scripts/emulateurs.js`, `README.md`
- Test: `tests/regles/acces.test.js`

**Interfaces:**
- Produces: scripts npm `emulateurs`, `test`, `test:regles` ; fonctions de règles `connectee()`, `autorisee()`, `editrice()` dans `firestore.rules`, réutilisées par les étapes suivantes pour chaque collection.

- [ ] **Step 1: Prérequis Java 21** — demander à Tom de lancer dans un terminal :
  `winget install EclipseAdoptium.Temurin.21.JDK`, puis rouvrir le terminal. Vérifier : `java -version` → `21.x`.

- [ ] **Step 2: Initialiser le projet** dans `C:\Users\Tom Passerman\Documents\Projets\FEPI-GUI\pilotage-logement` :
  `git init`, `package.json` (`"name": "pilotage-logement"`, `"private": true`, `"type": "module"`), puis
  `npm install --save-exact react@19.3.1 react-dom@19.3.1 react-router@8.5.5 firebase@13.5.1 lucide-react@1.94.0 workbox-window@7.4.1`
  `npm install --save-exact -D vite@8.4.4 @vitejs/plugin-react@6.3.1 vite-plugin-pwa@2.0.0 @vite-pwa/assets-generator@2.0.0 vitest@5.1.2 jsdom@31.3.0 @firebase/rules-unit-testing@6.0.0 firebase-tools@16.0.1 firebase-admin@14.7.0`
  Vérifier qu'aucune version de `package.json` ne contient `^`.
  Scripts :
  ```json
  "dev": "vite",
  "build": "vite build",
  "apercu": "vite build --mode development && vite preview --port 4173",
  "emulateurs": "node scripts/emulateurs.js",
  "test": "vitest run src",
  "test:regles": "firebase emulators:exec --only firestore --project demo-pilotage-logement \"vitest run tests/regles\"",
  "creer-compte": "node scripts/creer-compte.js",
  "icones": "pwa-assets-generator --preset minimal-2023 public/icone.svg"
  ```
  `.gitignore` : `node_modules/`, `dist/`, `dev-dist/`, `.emulateurs/`, `*-debug.log`, `cle-service*.json`, `.env*.local`, `sauvegarde*.json`.

- [ ] **Step 3: Configuration Firebase locale**
  `.firebaserc` → `{ "projects": { "default": "demo-pilotage-logement" } }`.
  `firebase.json` : `firestore.rules` / `firestore.indexes.json` (`{ "indexes": [], "fieldOverrides": [] }`) ;
  `emulators` : auth 9099, firestore 8080, ui activée port 4000, `singleProjectMode: true` ;
  `hosting` : `public: "dist"`, réécriture `** → /index.html`, en-tête `Cache-Control: no-cache` sur `/sw.js` et `/index.html`.
  `scripts/emulateurs.js` : lance `firebase emulators:start --project demo-pilotage-logement --export-on-exit=./.emulateurs`
  et ajoute `--import=./.emulateurs` **seulement si** `.emulateurs/firebase-export-metadata.json` existe
  (`child_process.spawn` avec `shell: true`, `stdio: 'inherit'`).

- [ ] **Step 4: Écrire les tests de règles (échouent tant que `firestore.rules` n'existe pas)** — `tests/regles/acces.test.js`,
  avec `initializeTestEnvironment({ projectId: 'demo-pilotage-logement', firestore: { rules: readFileSync('firestore.rules','utf8'), host: '127.0.0.1', port: 8080 } })`,
  `clearFirestore()` avant chaque test, fiches posées via `withSecurityRulesDisabled` :
  `utilisateurs/halimatou = { nom: 'Halimatou', role: 'editrice' }`, `utilisateurs/lecteur = { nom: 'Lecteur', role: 'lecture' }`.
  ```js
  test('une personne non connectée ne lit aucune fiche utilisateurs', () =>
    assertFails(getDoc(doc(anonyme.firestore(), 'utilisateurs/halimatou'))));
  test('chacune lit sa propre fiche', () =>
    assertSucceeds(getDoc(doc(env.authenticatedContext('lecteur').firestore(), 'utilisateurs/lecteur'))));
  test("personne ne lit la fiche d'une autre", () =>
    assertFails(getDoc(doc(env.authenticatedContext('lecteur').firestore(), 'utilisateurs/halimatou'))));
  test('même l\'éditrice ne peut pas changer son rôle', () =>
    assertFails(updateDoc(doc(env.authenticatedContext('halimatou').firestore(), 'utilisateurs/halimatou'), { role: 'lecture' })));
  test('personne ne crée de fiche utilisateurs depuis l\'appli', () =>
    assertFails(setDoc(doc(env.authenticatedContext('inconnu').firestore(), 'utilisateurs/inconnu'), { nom: 'X', role: 'editrice' })));
  test('une collection non prévue est fermée, même pour l\'éditrice', () =>
    assertFails(setDoc(doc(env.authenticatedContext('halimatou').firestore(), 'divers/x'), { a: 1 })));
  ```

- [ ] **Step 5: Lancer — doit échouer**
  Run: `npm run test:regles` · Expected: échec (fichier de règles absent).

- [ ] **Step 6: Écrire `firestore.rules`** (`rules_version = '2'`) avec trois fonctions — `connectee()` (`request.auth != null`),
  `autorisee()` (connectée **et** `exists(.../utilisateurs/$(request.auth.uid))`), `editrice()` (autorisée **et** `get(...).data.role == 'editrice'`) —
  et une seule règle : `match /utilisateurs/{uid} { allow read: if connectee() && request.auth.uid == uid; allow write: if false; }`.
  Pas de règle générique `{document=**}` : tout ce qui n'est pas listé est refusé. Les collections suivantes
  (`parametres`, `phases`, `taches`, `jalons`, `programmes`) seront ajoutées avec leur validation dans les étapes 2 et 3.

- [ ] **Step 7: Lancer — doit passer**
  Run: `npm run test:regles` · Expected: 6 tests PASS.

- [ ] **Step 8: README minimal** — sections « Prérequis » (Node 26, Java 21), « Lancer en local » (`npm install`,
  `npm run emulateurs` dans un terminal, `npm run dev` dans un autre, ouvrir http://localhost:5173),
  « Tests » (`npm test`, `npm run test:regles`). Le README complet viendra à l'étape 5.

- [ ] **Step 9: Commit** — `chore: socle du projet, émulateurs Firebase et règles d'accès testées`

---

### Task 2: Connexion et session

**Files:**
- Create: `.env.development`, `src/firebase.js`, `src/lib/messages.js`, `src/lib/etatSession.js`, `src/lib/session.jsx`, `scripts/creer-compte.js`, `src/ecrans/Connexion.jsx`, `src/ecrans/PasAcces.jsx`, `index.html`, `vite.config.js` (sans PWA), `src/main.jsx`, `src/App.jsx` (routes minimales), `src/styles.css` (base)
- Test: `src/lib/messages.test.js`, `src/lib/etatSession.test.js`

**Interfaces:**
- Consumes: émulateurs de Task 1.
- Produces:
  - `src/firebase.js` : `export const app, auth, db`.
  - `src/lib/messages.js` : `messageErreur(code: string): string`.
  - `src/lib/etatSession.js` : `etatSession({ utilisateur, profil }): 'chargement' | 'deconnectee' | 'sans_acces' | 'connectee'` (pure, sans import Firebase).
  - `src/lib/session.jsx` : `<SessionProvider>` ; `useSession(): { etat, nom: string|null, role: 'editrice'|'lecture'|null, estEditrice: boolean, seConnecter(email, motDePasse): Promise<void>, seDeconnecter(): Promise<void>, envoyerReinitialisation(email): Promise<void> }`.
    `seConnecter` et `envoyerReinitialisation` rejettent avec `new Error(messageErreur(code))`.
  - `npm run creer-compte -- --email <e> --mot-de-passe <m> --nom <n> --role editrice|lecture`.

- [ ] **Step 1: Tests `messageErreur`** — `src/lib/messages.test.js` :
  ```js
  expect(messageErreur('auth/invalid-credential')).toBe('Email ou mot de passe incorrect.');
  expect(messageErreur('auth/wrong-password')).toBe('Email ou mot de passe incorrect.');
  expect(messageErreur('auth/user-not-found')).toBe('Email ou mot de passe incorrect.');
  expect(messageErreur('auth/invalid-email')).toBe("Cette adresse email n'est pas valide.");
  expect(messageErreur('auth/too-many-requests')).toBe("Trop d'essais. Patientez quelques minutes, puis réessayez.");
  expect(messageErreur('auth/network-request-failed')).toBe('Pas de connexion internet. La première connexion demande internet. Réessayez quand vous avez du réseau.');
  expect(messageErreur('auth/missing-password')).toBe('Saisissez votre mot de passe.');
  expect(messageErreur('nimporte-quoi')).toBe('Une erreur est survenue. Réessayez.');
  ```

- [ ] **Step 2: Tests `etatSession`** — `src/lib/etatSession.test.js` (`profil` = `undefined` tant que non reçu, sinon `{ existe, depuisCache, nom, role }`) :
  ```js
  test('auth pas encore connue', () => expect(etatSession({ utilisateur: undefined })).toBe('chargement'));
  test('déconnectée', () => expect(etatSession({ utilisateur: null })).toBe('deconnectee'));
  test('profil pas encore reçu', () => expect(etatSession({ utilisateur: U, profil: undefined })).toBe('chargement'));
  test('profil absent du cache seulement : on attend le réseau', () =>
    expect(etatSession({ utilisateur: U, profil: { existe: false, depuisCache: true } })).toBe('chargement'));
  test('profil absent côté serveur : pas d\'accès', () =>
    expect(etatSession({ utilisateur: U, profil: { existe: false, depuisCache: false } })).toBe('sans_acces'));
  test('hors ligne avec profil en cache : connectée', () =>
    expect(etatSession({ utilisateur: U, profil: { existe: true, depuisCache: true, nom: 'Halimatou', role: 'editrice' } })).toBe('connectee'));
  ```
  (`U = { uid: 'halimatou' }`.)

- [ ] **Step 3: Lancer — doivent échouer** · Run: `npm test` · Expected: FAIL (modules introuvables).

- [ ] **Step 4: Implémenter `messageErreur`** (table de correspondance + défaut) **et `etatSession`** (`src/lib/etatSession.js`, aucun import de Firebase pour que les tests tournent sans navigateur).

- [ ] **Step 5: Lancer — doivent passer** · Run: `npm test` · Expected: tous PASS.

- [ ] **Step 6: Firebase côté appli**
  `.env.development` : `VITE_FIREBASE_API_KEY=demo-cle`, `VITE_FIREBASE_AUTH_DOMAIN=demo-pilotage-logement.firebaseapp.com`,
  `VITE_FIREBASE_PROJECT_ID=demo-pilotage-logement`, `VITE_FIREBASE_APP_ID=demo-app`, `VITE_EMULATEURS=1`.
  `src/firebase.js` : `initializeApp` depuis ces variables ; `db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })` ;
  `auth = getAuth(app)` puis `auth.languageCode = 'fr'` ; si `import.meta.env.VITE_EMULATEURS === '1'` :
  `connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })` et `connectFirestoreEmulator(db, '127.0.0.1', 8080)`.

- [ ] **Step 7: `SessionProvider`** — `onAuthStateChanged` → `utilisateur` ; quand connectée, `onSnapshot(doc(db,'utilisateurs',uid), { includeMetadataChanges: true }, …)` →
  `profil = { existe: snap.exists(), depuisCache: snap.metadata.fromCache, nom, role }` ; désabonnement à la déconnexion ;
  `etat` calculé par `etatSession`. `seConnecter` = `signInWithEmailAndPassword` ; `envoyerReinitialisation` = `sendPasswordResetEmail`.

- [ ] **Step 8: `scripts/creer-compte.js`** — lit `--email --mot-de-passe --nom --role` (`node:util` `parseArgs`), refuse un rôle autre que `editrice`/`lecture`.
  Sans `--prod` : fixe `process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099'` et `FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080'` **avant** d'initialiser firebase-admin
  (`projectId: 'demo-pilotage-logement'`). `--prod` : affiche « Disponible à l'étape 5 » et s'arrête.
  Crée l'utilisateur Auth puis `utilisateurs/{uid} = { nom, role }` ; affiche « Compte créé : <email> (<role>) ».

- [ ] **Step 9: Écrans**
  - `Connexion.jsx` : titre « Logement FEPI-GUI », champs « Adresse email » (`type=email`, `autocomplete=username`) et « Mot de passe » (`autocomplete=current-password`, bouton « Afficher »),
    bouton « Se connecter » (désactivé + « Connexion… » pendant l'envoi), erreur affichée en `role="alert"` avec le message de `seConnecter`.
    Lien « Mot de passe oublié ? » → utilise l'email saisi (sinon « Saisissez d'abord votre adresse email. ») puis affiche toujours
    « Si un compte existe pour cette adresse, un email vient de vous être envoyé. ».
  - `PasAcces.jsx` : « Votre compte n'a pas encore accès à l'application. Demandez à Tom de l'activer. » + bouton « Se déconnecter ».
  - `App.jsx` : `chargement` → « Chargement… » centré ; `deconnectee` → Connexion ; `sans_acces` → PasAcces ; `connectee` → « Bonjour {nom} » (remplacé en Task 3).

- [ ] **Step 10: Vérifier en vrai** — `npm run emulateurs` (terminal 1),
  `npm run creer-compte -- --email halimatou@exemple.gn --mot-de-passe Logement2026 --nom Halimatou --role editrice`,
  `npm run creer-compte -- --email sansacces@exemple.gn --mot-de-passe Logement2026 --nom Test --role lecture` puis supprimer sa fiche
  `utilisateurs` dans l'interface http://localhost:4000, `npm run dev` (terminal 2). Contrôler : mauvais mot de passe → message français ;
  bon → « Bonjour Halimatou » ; compte sans fiche → écran PasAcces ; rechargement → reste connectée.
  Captures 360×800 et 1366×768 de l'écran de connexion.

- [ ] **Step 11: Commit** — `feat: connexion par email et mot de passe, gestion des accès`

---

### Task 3: Coquille de l'appli (navigation et écrans vides)

**Files:**
- Create: `src/composants/Navigation.jsx`, `src/ecrans/Accueil.jsx`, `src/ecrans/FeuilleDeRoute.jsx`, `src/ecrans/Programmes.jsx`, `src/ecrans/Reglages.jsx`
- Modify: `src/App.jsx`, `src/styles.css`

**Interfaces:**
- Consumes: `useSession()` (Task 2).
- Produces: routes `/`, `/feuille-de-route`, `/programmes`, `/reglages` (react-router, `BrowserRouter`) ; mise en page `<Navigation/>` + `<main>` que les étapes 2–4 remplissent.

- [ ] **Step 1: Variables CSS** dans `styles.css` : `--texte: 18px`, `--cible: 48px`, palette sobre (fond clair, une couleur d'accent, rouge pour retard, vert pour fait),
  contrastes AA ; focus visible ; `@media (min-width: 900px)` pour la barre latérale.

- [ ] **Step 2: `Navigation.jsx`** — 4 `NavLink` avec icône lucide + libellé toujours visible : `House` « Accueil », `Route` « Feuille de route »,
  `Building2` « Programmes », `Settings` « Réglages » ; `aria-current` sur l'actif ; barre fixe en bas (< 900 px) avec `padding-bottom: env(safe-area-inset-bottom)`, latérale au-delà.

- [ ] **Step 3: Écrans** — `Accueil` : « Bonjour {nom} » ; `FeuilleDeRoute` et `Programmes` : titre + « Cet écran arrive à la prochaine étape. » ;
  `Reglages` : titre, nom et rôle en clair (« Éditrice » / « Lecture seule »), bouton « Se déconnecter » avec confirmation
  « Se déconnecter de l'application ? » (`<dialog>` natif, boutons « Se déconnecter » / « Annuler »).

- [ ] **Step 4: Vérifier** — `npm run dev` : navigation entre les 4 écrans, déconnexion confirmée ramène à la connexion, clavier (Tab) atteint chaque lien.
  Captures 360×800 et 1366×768 des 4 écrans ; aucun texte coupé, aucune cible < 48 px.

- [ ] **Step 5: Commit** — `feat: navigation et écrans de base`

---

### Task 4: Hors ligne (PWA, bandeau réseau, stockage persistant)

**Files:**
- Create: `public/icone.svg`, `src/lib/reseau.js`, `src/lib/stockage.js`, `src/composants/Bandeau.jsx`, `src/composants/MiseAJour.jsx`
- Modify: `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`
- Test: `src/lib/reseau.test.js`, `src/lib/stockage.test.js`

**Interfaces:**
- Produces:
  - `src/lib/reseau.js` : `etatBandeau({ enLigne: boolean, envoisEnAttente: number }): 'hors_ligne' | 'envoi' | null` ;
    `suivreEcriture(promesse: Promise): Promise` (compte l'écriture en attente jusqu'à ce que la promesse se termine ; **seul point d'entrée des écritures** pour les étapes suivantes, sans `await` côté écran) ;
    `useEtatReseau(): 'hors_ligne' | 'envoi' | null` (`useSyncExternalStore` sur `online`/`offline` + compteur).
  - `src/lib/stockage.js` : `demanderStockagePersistant(): Promise<boolean>`.

- [ ] **Step 1: Tests**
  `reseau.test.js` :
  ```js
  expect(etatBandeau({ enLigne: false, envoisEnAttente: 0 })).toBe('hors_ligne');
  expect(etatBandeau({ enLigne: false, envoisEnAttente: 3 })).toBe('hors_ligne');
  expect(etatBandeau({ enLigne: true, envoisEnAttente: 2 })).toBe('envoi');
  expect(etatBandeau({ enLigne: true, envoisEnAttente: 0 })).toBe(null);
  test('suivreEcriture compte puis décompte, même en cas d\'échec', async () => {
    let finir; const p = new Promise((r) => (finir = r));
    suivreEcriture(p); expect(nombreEnvoisEnAttente()).toBe(1);
    finir(); await p; await Promise.resolve(); expect(nombreEnvoisEnAttente()).toBe(0);
    await suivreEcriture(Promise.reject(new Error('x'))).catch(() => {}); expect(nombreEnvoisEnAttente()).toBe(0);
  });
  ```
  (`nombreEnvoisEnAttente(): number` exportée pour le test et le hook.)
  `stockage.test.js` (via `vi.stubGlobal('navigator', …)`) : API absente → `false` ; déjà persistant → `true` sans appeler `persist` ;
  `persist()` renvoie `false` → `false` ; `persist()` lève une erreur → `false` (jamais d'exception).

- [ ] **Step 2: Lancer — doivent échouer** · Run: `npm test` · Expected: FAIL.

- [ ] **Step 3: Implémenter `reseau.js` et `stockage.js`.**

- [ ] **Step 4: Lancer — doivent passer** · Run: `npm test` · Expected: tous PASS.

- [ ] **Step 5: PWA**
  `public/icone.svg` : maison stylisée, simple, lisible à 48 px. `npm run icones` génère les PNG dans `public/`.
  `vite.config.js` : `VitePWA({ registerType: 'prompt', includeAssets: ['favicon.ico'], manifest: { name: 'Logement FEPI-GUI', short_name: 'Logement', lang: 'fr', start_url: '/', display: 'standalone', background_color, theme_color, icons: [64, 192, 512, maskable 512] }, workbox: { navigateFallback: '/index.html', globPatterns: ['**/*.{js,css,html,svg,png,ico}'] } })`.
  `index.html` : `lang="fr"`, `<meta name="theme-color">`, viewport `width=device-width, initial-scale=1, viewport-fit=cover`.
  `main.jsx` : appelle `demanderStockagePersistant()` au démarrage (résultat ignoré).

- [ ] **Step 6: Composants**
  - `Bandeau.jsx` (en haut, `role="status"`, `aria-live="polite"`) : `hors_ligne` → « Hors ligne — vos modifications seront envoyées au retour du réseau » ;
    `envoi` → « Envoi de vos modifications… » ; passage de `envoi` à `null` → « Tout est à jour » pendant 3 s ; sinon rien.
  - `MiseAJour.jsx` : `useRegisterSW` (`virtual:pwa-register/react`) ; si `needRefresh` → « Une nouvelle version est disponible » + bouton « Mettre à jour » (`updateServiceWorker(true)`).
  - Les deux montés dans `App.jsx` pour tous les états (y compris l'écran de connexion).

- [ ] **Step 7: Vérifier en vrai** — `npm run emulateurs` puis `npm run apercu` (http://localhost:4173) :
  1. Lighthouse / DevTools « Application » : manifeste valide, service worker actif, appli installable (icône d'installation dans la barre d'adresse de Chrome).
  2. Connectée, DevTools → Network « Offline » → bandeau hors ligne affiché ; recharger la page → l'appli s'ouvre, toujours connectée, navigation OK.
  3. Repasser en ligne → bandeau disparaît.
  4. Modifier un texte, relancer `npm run apercu`, recharger l'onglet ouvert → bandeau « Une nouvelle version est disponible » ; « Mettre à jour » charge la nouvelle version.
  5. Console : `await navigator.storage.persisted()` → noter le résultat (Chrome peut refuser hors installation ; ce n'est pas un échec).
  Captures 360×800 et 1366×768 avec le bandeau hors ligne.

- [ ] **Step 8: Commit** — `feat: appli installable et utilisable hors ligne`

---

### Task 5: Vérification de l'étape et passage à Tom

- [ ] **Step 1:** `npm test` et `npm run test:regles` → tout PASS ; `npm run build` sans erreur ; taille du JS principal compressé (gzip) notée — cible < 300 Ko.
- [ ] **Step 2:** Message à Tom (quelques lignes) : ce qui a été fait, et comment le vérifier lui-même — commandes précédées de « 🟨 À TAPER », dans l'ordre :
  émulateurs, création de compte, `npm run dev`, connexion, puis `npm run apercu` et test hors ligne dans Chrome (F12 → Network → Offline).
