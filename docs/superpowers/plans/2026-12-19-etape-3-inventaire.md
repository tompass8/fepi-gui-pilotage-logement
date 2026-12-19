# Étape 3 — Inventaire des programmes : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Halimatou tient l'inventaire des programmes de logements des membres : une fiche par programme, recherche,
filtres et totaux (programmes, logements, logements livrés), saisie possible hors ligne ; des programmes d'exemple
marqués « Exemple » se suppriment en un bouton. Le contenu prérempli de la feuille de route est aligné sur sa propre
feuille de route (`Documents-mission\Feuille de route VP Logement.pptx`).

**Architecture:** Même schéma que l'étape 2 : collection `programmes` validée par les règles ; calculs purs
(`filtrerProgrammes`, `totauxInventaire`) dans `calculs.js` ; montants GNF dans `format.js` ; validation par champ dans
`validation.js` ; écrans liste / fiche / formulaire sous `src/ecrans/programmes/`, en pages (routes) et non en fenêtres
(formulaire long, lisible sur téléphone). Les exemples sont créés par un script séparé (`npm run exemples`).

**Tech Stack:** inchangée, **aucune nouvelle dépendance**.

**Spec:** `docs/superpowers/specs/2026-12-18-pilotage-logement-design.md` — §7 (`programmes`, règles), §8 (totaux inventaire),
§9.5–9.7 (écrans, « Supprimer les données d'exemple »), §10 (données d'exemple), §12 étape 3.
Source métier : `..\Documents-mission\` (fiche de mission, feuille de route, présentation).

## Global Constraints

- Contraintes de l'étape 2 inchangées (français sans jargon, LF, `ecrire()` sans `await`, annonces, confirmations, 48 px, 360×800 / 1366×768, Java 25 pour l'émulateur, commits en français avec `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`).
- Montants : **entiers GNF**, affichés « 1 500 000 GNF » (espaces fines insécables de `Intl` `fr-FR`), saisis avec ou sans séparateurs.
- Champs texte vides stockés `''` ; prix et date de livraison vides stockés `null`.
- Limites (identiques règles / formulaire) : membre et nom 1–120, ville 1–80, quartier ≤ 80, financement ≤ 200, contact ≤ 200, remarques ≤ 2000, logements entier 1–100 000, prix entiers 0–1 000 000 000 000.
- Les données d'exemple portent `exemple: true` ; l'appli ne pose jamais ce champ et le conserve à la modification.

## Review Focus

1. **Montant saisi « 1.500.000 », « 1 500 000 GNF » ou « 1,5 million »** → les deux premiers lus 1 500 000, le troisième refusé avec « Écrivez le montant en chiffres, par exemple 1 500 000. ». Testé : `format.test.js` + `validation.test.js` (Task 2, 3).
2. **Recherche sans accents ni majuscules** (« kaloum », « societe ») → trouve « Kaloum », « Société ». Testé : `calculs.test.js` (Task 2).
3. **Prix minimum supérieur au maximum** → message sur le champ, rien d'écrit ; règle refuse aussi. Testé : `validation.test.js` + `programmes.test.js` (Task 3).
4. **« Supprimer les données d'exemple » alors qu'elle a déjà saisi de vrais programmes** → seuls les `exemple: true` disparaissent, et le nombre est annoncé avant. Contrôle manuel (Task 4, Step 6).
5. **Ouvrir la fiche d'un programme supprimé (lien gardé, autre appareil)** → « Ce programme n'existe plus. » + retour à la liste, pas d'écran vide. Contrôle manuel (Task 5, Step 6).

---

## Structure des fichiers

```
scripts/contenu-initial.js (+ .test.js)    MODIFIÉ : tâches et jalons alignés sur sa feuille de route
scripts/exemples-programmes.js (+ .test.js) 6 programmes d'exemple
scripts/exemples.js                        crée les exemples (refuse s'il y en a déjà)
src/lib/format.js (+ test)                 + formaterGNF, lireMontant
src/lib/calculs.js (+ test)                + filtrerProgrammes, totauxInventaire, villesConnues
src/lib/libelles.js                        + TYPES_PROGRAMME, AVANCEMENTS_PROGRAMME, ACCES
src/lib/validation.js (+ test)             + erreursProgramme
src/lib/donnees.js                         useListe(nom, tri = 'ordre') ; ajouter() renvoie l'id ; + useExemples, supprimerExemples
firestore.rules, tests/regles/programmes.test.js
src/ecrans/programmes/Programmes.jsx, Filtres.jsx, Totaux.jsx, CarteProgramme.jsx, FicheProgramme.jsx, FormulaireProgramme.jsx
src/ecrans/Reglages.jsx                    + bloc « Données d'exemple »
src/App.jsx                                + routes /programmes/nouveau, /programmes/:id, /programmes/:id/modifier
```
Supprimé : `src/ecrans/Programmes.jsx`.

---

### Task 1: Contenu prérempli aligné sur sa feuille de route

**Files:** Modify `scripts/contenu-initial.js`, `scripts/contenu-initial.test.js`

**Interfaces:** Produces les mêmes exports (`DATE_DEBUT`, `PHASES`, `TACHES`, `JALONS`) ; phases et ids inchangés.

Source : `Feuille de route VP Logement.pptx` (diapos « Vos 30 premiers jours », phases 1–4, « Les jalons à suivre au Bureau »).

- [ ] **Step 1: Mettre à jour le test**
  ```js
  expect(TACHES.filter((t) => t.phaseId === 'demarrage').map((t) => t.libelle)).toEqual([
    'Caler les attentes avec le Président et valider la feuille de route',
    'Réunir les VP Financement, Promotion immobilière et Foncier',
    'Former une commission Logement de 4 à 6 membres volontaires',
    'Envoyer la fiche de recensement à tous les membres',
    "Demander un premier rendez-vous au ministère de l'Habitat",
  ]);
  expect(TACHES).toHaveLength(25);
  expect(JALONS.map((j) => [j.phaseId, j.libelle, j.echeanceJours])).toEqual([
    ['demarrage', 'Équipe en place et feuille de route validée', 30],
    ['phase-1', 'Inventaire des programmes présenté au Bureau', 92],
    ['phase-2', "État des lieux de l'offre et de la demande publié", 181],
    ['phase-3', "Dossiers de programmes présentés à l'État et aux bailleurs", 365],
    ['phase-4', 'Au moins 1 partenariat employeur ou bancaire signé', 365],
    ['phase-4', "Bilan de la mission intégré au rapport annuel de l'AG", 365],
  ]);
  ```
  (les tests « 5 phases » et « chaque tâche appartient à une phase » restent).
- [ ] **Step 2: Lancer — doit échouer** · Run: `npm test` · Expected: FAIL.
- [ ] **Step 3: Mettre à jour `contenu-initial.js`** — tâches par phase :
  - Phase 1 : « Diffuser une fiche de recensement courte (10 minutes à remplir) », « Relancer les membres par téléphone », « Rassembler les réponses dans l'inventaire », « Rencontrer le ministère de l'Habitat », « Premiers contacts avec banques et employeurs » ;
  - Phase 2 : « Choisir quelques zones prioritaires », « Compléter l'inventaire avec prix et volumes », « Entretiens avec employeurs, banques, locataires et diaspora », « Croiser l'offre et la demande pour voir les manques », « Rédiger, faire valider et publier l'état des lieux » ;
  - Phase 3 : « Choisir 2 ou 3 programmes prioritaires avec les membres », « Monter un dossier clair par programme (besoin, terrain, prix, financement) », « Rédiger une note pour l'État (crédit long, location-accession, épargne-logement) », « Présenter au ministère et aux bailleurs, puis ajuster », « Organiser des portes ouvertes ou un salon de l'habitat » ;
  - Phase 4 : « Cibler 3 à 5 grands employeurs pour loger leurs salariés », « Négocier une offre de crédit ou d'épargne-logement avec une banque », « Faire valider puis signer les conventions », « Écrire le bilan pour le rapport annuel de l'AG », « Préparer la feuille de route de l'année suivante ».
  Livrable du Démarrage : « Une équipe, un plan validé et un premier contact avec l'État ».
- [ ] **Step 4: Lancer — doit passer** · Run: `npm test` · Expected: PASS.
- [ ] **Step 5: Commit** — `feat: feuille de route préremplie alignée sur celle de Halimatou`

---

### Task 2: Montants et calculs de l'inventaire

**Files:** Modify `src/lib/format.js`, `src/lib/calculs.js`, `src/lib/libelles.js` · Test: `src/lib/format.test.js`, `src/lib/calculs.test.js`

**Interfaces:**
- Produces:
  - `formaterGNF(montant: number): string` (`Intl.NumberFormat('fr-FR')` + « GNF ») · `lireMontant(texte: string): number | null | NaN` (vide → `null` ; espaces, points, « GNF » ignorés ; sinon chiffres seuls → entier ; autre → `NaN`)
  - `sansAccents(texte): string` (minuscules, accents retirés — `normalize('NFD')`)
  - `filtrerProgrammes(programmes, { recherche = '', type = '', avancement = '', ville = '', femmes = false, jeunes = false, diaspora = false }): programme[]`
  - `totauxInventaire(programmes): { programmes, logements, logementsLivres, parType: Record<type, { programmes, logements }>, parAvancement: Record<avancement, { programmes, logements }> }` (toutes les clés présentes, à 0 si vides)
  - `villesConnues(programmes): string[]` (uniques, triées `localeCompare('fr')`, sans vide)
  - `libelles.js` : `TYPES_PROGRAMME = { social: 'Social', economique: 'Économique', moyen_standing: 'Moyen standing', standing: 'Standing' }`, `AVANCEMENTS_PROGRAMME = { en_projet: 'En projet', terrain_acquis: 'Terrain acquis', en_construction: 'En construction', livre: 'Livré' }`, `ACCES = { accesFemmes: 'Femmes', accesJeunes: 'Jeunes', accesDiaspora: 'Diaspora' }`

- [ ] **Step 1: Tests**
  ```js
  // format.test.js — l'espace de Intl est insécable : on la normalise pour comparer
  const n = (t) => t.replace(/\s/g, ' ');
  expect(n(formaterGNF(1500000))).toBe('1 500 000 GNF');
  expect(n(formaterGNF(0))).toBe('0 GNF');
  expect(lireMontant('')).toBe(null);
  expect(lireMontant('1500000')).toBe(1500000);
  expect(lireMontant('1 500 000')).toBe(1500000);
  expect(lireMontant('1.500.000')).toBe(1500000);
  expect(lireMontant(' 1 500 000 GNF ')).toBe(1500000);
  expect(lireMontant('1,5 million')).toBeNaN();
  expect(lireMontant('-5')).toBeNaN();
  ```
  ```js
  // calculs.test.js
  const PR = [
    { id: 'a', membre: 'Société Kaloum Habitat', nom: 'Les Palmiers', ville: 'Conakry', quartier: 'Kaloum', type: 'social', avancement: 'livre', nbLogements: 40, accesFemmes: true, accesJeunes: false, accesDiaspora: false },
    { id: 'b', membre: 'Bâtir Guinée', nom: 'Cité Espoir', ville: 'Kindia', quartier: '', type: 'economique', avancement: 'en_construction', nbLogements: 120, accesFemmes: true, accesJeunes: true, accesDiaspora: false },
    { id: 'c', membre: 'Immo Boké', nom: 'Résidence du Fleuve', ville: 'Boké', quartier: 'Centre', type: 'standing', avancement: 'en_projet', nbLogements: 15, accesFemmes: false, accesJeunes: false, accesDiaspora: true },
  ];
  const ids = (l) => l.map((p) => p.id);
  expect(ids(filtrerProgrammes(PR, {}))).toEqual(['a', 'b', 'c']);
  expect(ids(filtrerProgrammes(PR, { recherche: 'kaloum' }))).toEqual(['a']);
  expect(ids(filtrerProgrammes(PR, { recherche: 'societe' }))).toEqual(['a']);
  expect(ids(filtrerProgrammes(PR, { recherche: 'BATIR' }))).toEqual(['b']);
  expect(ids(filtrerProgrammes(PR, { recherche: 'résidence fleuve' }))).toEqual(['c']);   // tous les mots, dans n'importe quel champ
  expect(ids(filtrerProgrammes(PR, { type: 'economique' }))).toEqual(['b']);
  expect(ids(filtrerProgrammes(PR, { ville: 'Boké' }))).toEqual(['c']);
  expect(ids(filtrerProgrammes(PR, { femmes: true, jeunes: true }))).toEqual(['b']);
  expect(ids(filtrerProgrammes(PR, { avancement: 'livre', recherche: 'cite' }))).toEqual([]);
  const t = totauxInventaire(PR);
  expect([t.programmes, t.logements, t.logementsLivres]).toEqual([3, 175, 40]);
  expect(t.parType.economique).toEqual({ programmes: 1, logements: 120 });
  expect(t.parType.moyen_standing).toEqual({ programmes: 0, logements: 0 });
  expect(t.parAvancement.en_construction).toEqual({ programmes: 1, logements: 120 });
  expect(totauxInventaire([]).logements).toBe(0);
  expect(villesConnues([...PR, { ...PR[0], id: 'd' }, { ...PR[0], id: 'e', ville: '' }])).toEqual(['Boké', 'Conakry', 'Kindia']);
  ```
- [ ] **Step 2: Lancer — doivent échouer** · Run: `npm test` · Expected: FAIL.
- [ ] **Step 3: Implémenter.** Recherche : texte coupé en mots ; chaque mot doit apparaître (sans accents) dans `membre + nom + ville + quartier`.
- [ ] **Step 4: Lancer — doivent passer** · Run: `npm test` · Expected: PASS.
- [ ] **Step 5: Commit** — `feat: montants en GNF, recherche et totaux de l'inventaire`

---

### Task 3: Règles et validation des programmes

**Files:** Modify `firestore.rules`, `src/lib/validation.js` · Create `tests/regles/programmes.test.js` · Test: `src/lib/validation.test.js`

**Interfaces:**
- Consumes: `lireMontant`, `validerDate` (existants).
- Produces: `erreursProgramme(formulaire): Record<champ, string>` (objet vide si tout va bien). `formulaire` = valeurs brutes du formulaire, toutes en texte sauf les 3 cases (booléens) : `{ membre, nom, ville, quartier, type, nbLogements, prixMin, prixMax, avancement, financement, dateLivraison, accesFemmes, accesJeunes, accesDiaspora, contact, remarques }`.

- [ ] **Step 1: Tests de règles** — `programmes.test.js` (même structure que `feuille-de-route.test.js`, `remettreAZero` pose `programmes/p1` valide avec `exemple: true`). Programme valide de référence :
  `{ membre:'Bâtir Guinée', nom:'Cité Espoir', ville:'Kindia', quartier:'', type:'economique', nbLogements:120, prixMin:150000000, prixMax:300000000, avancement:'en_construction', financement:'', dateLivraison:'2027-06-30', accesFemmes:true, accesJeunes:true, accesDiaspora:false, contact:'', remarques:'', creeLe:T, modifieLe:T }`.
  Tests : lecteur lit ; anonyme refusé ; lecteur ne crée pas ; éditrice crée le programme valide ; refusé si `nbLogements: 0`, `nbLogements: 2.5`, `type: 'luxe'`, `avancement: 'fini'`, `prixMin: 300000000, prixMax: 150000000`, `prixMin: -1`, `membre: ''`, champ inconnu `pirate`, `dateLivraison: '30/06/2027'`, `remarques` de 2001 caractères ; accepté avec `prixMin: null, prixMax: null, dateLivraison: null` ; modification gardant `exemple: true` acceptée ; `exemple: 'oui'` refusé ; éditrice supprime ; lecteur ne supprime pas.
- [ ] **Step 2: Lancer — doivent échouer** · Run: `npm run test:regles` · Expected: les tests « lecteur lit », « crée », « accepté avec null », « garde exemple », « supprime » FAIL.
- [ ] **Step 3: Règles `match /programmes/{id}`** : lecture `autorisee()` ; `create` (avec `creeLe == request.time`), `update`, `delete` pour `editrice()` ; `programmeValide()` : clés ⊆ liste des champs + `exemple`, `creeLe`, `modifieLe` ; ⊇ `membre, nom, ville, type, nbLogements, avancement` ; limites des Global Constraints ; `type`/`avancement` dans les énumérations ; prix `null` ou `int` 0–10¹² et `prixMin ≤ prixMax` quand les deux sont des entiers ; `dateLivraison` `null` ou texte `^[0-9]{4}-[0-9]{2}-[0-9]{2}$` ; accès en `bool` ; `exemple` absent ou `bool`.
- [ ] **Step 4: Lancer — doivent passer** · Run: `npm run test:regles` · Expected: tous PASS.
- [ ] **Step 5: Tests `erreursProgramme`** — base `OK` = formulaire valide (texte) ; :
  ```js
  expect(erreursProgramme(OK)).toEqual({});
  expect(erreursProgramme({ ...OK, membre: ' ' }).membre).toBe("Écrivez le nom de l'entreprise membre.");
  expect(erreursProgramme({ ...OK, nom: '' }).nom).toBe('Écrivez le nom du programme.');
  expect(erreursProgramme({ ...OK, ville: '' }).ville).toBe('Écrivez la ville.');
  expect(erreursProgramme({ ...OK, type: '' }).type).toBe('Choisissez le type de logements.');
  expect(erreursProgramme({ ...OK, avancement: '' }).avancement).toBe("Choisissez l'avancement.");
  expect(erreursProgramme({ ...OK, nbLogements: '' }).nbLogements).toBe('Indiquez le nombre de logements.');
  expect(erreursProgramme({ ...OK, nbLogements: '12,5' }).nbLogements).toBe('Le nombre de logements doit être un nombre entier, au moins 1.');
  expect(erreursProgramme({ ...OK, prixMin: '1,5 million' }).prixMin).toBe('Écrivez le montant en chiffres, par exemple 1 500 000.');
  expect(erreursProgramme({ ...OK, prixMin: '300 000 000', prixMax: '150 000 000' }).prixMax).toBe('Le prix maximum doit être supérieur ou égal au prix minimum.');
  expect(erreursProgramme({ ...OK, dateLivraison: '2027-02-30' }).dateLivraison).toBe("Cette date n'existe pas.");
  expect(erreursProgramme({ ...OK, dateLivraison: '' })).toEqual({});
  expect(erreursProgramme({ ...OK, remarques: 'x'.repeat(2001) }).remarques).toBe('Les remarques sont trop longues (2000 caractères au plus).');
  ```
- [ ] **Step 6: Lancer — doit échouer**, **Step 7: implémenter**, **Step 8: lancer — doit passer** (`npm test`).
- [ ] **Step 9: Commit** — `feat: règles et validation des fiches programme`

---

### Task 4: Données d'exemple

**Files:** Create `scripts/exemples-programmes.js`, `scripts/exemples-programmes.test.js`, `scripts/exemples.js` · Modify `package.json` (`"exemples": "node scripts/exemples.js"`), `src/lib/donnees.js`, `src/ecrans/Reglages.jsx`, `README.md`

**Interfaces:**
- Produces:
  - `EXEMPLES_PROGRAMMES` : 6 programmes complets (tous les champs du formulaire, valeurs typées), `exemple: true`, membres préfixés « [Exemple] », villes Conakry (Kaloum, Ratoma, Matoto), Kindia, Boké ; les 4 types et les 4 avancements représentés ; au moins un sans prix.
  - `donnees.js` : `useListe(nom, tri = 'ordre')` ; `ajouter(nom, champs): string` (renvoie l'id) ; `useExemples(): number` (nombre de `programmes` où `exemple == true`) ; `supprimerExemples(): void` (lit les ids depuis le cache, `supprimer` chacun).
- [ ] **Step 1: Test** — `exemples-programmes.test.js` : 6 éléments ; tous `exemple === true` et `membre.startsWith('[Exemple] ')` ; `new Set(types).size === 4` et `new Set(avancements).size === 4` ; chacun converti en valeurs de formulaire (texte) donne `erreursProgramme(...)` = `{}`.
- [ ] **Step 2: FAIL**, **Step 3: écrire `exemples-programmes.js`**, **Step 4: PASS** (`npm test`).
- [ ] **Step 5: `scripts/exemples.js`** — via `initialiserAdmin()` ; refuse si un programme `exemple == true` existe (« Les exemples sont déjà là : rien n'a été fait. ») ; sinon `WriteBatch` (`creeLe`/`modifieLe` serveur) ; « 6 programmes d'exemple ajoutés. Supprimez-les quand vous voulez dans Réglages. ».
- [ ] **Step 6: Réglages** — bloc « Données d'exemple » visible pour l'éditrice seulement s'il en reste : « 6 programmes d'exemple sont affichés dans l'inventaire. » + bouton « Supprimer les données d'exemple » → `Dialogue` « Supprimer les 6 programmes d'exemple ? Vos propres programmes ne seront pas touchés. » → `supprimerExemples()` + `annoncer('Les programmes d'exemple ont été supprimés.')`.
  Vérifier en vrai : `npm run exemples` (2 fois : la 2ᵉ refuse), ajouter un vrai programme (Task 5) puis supprimer les exemples → seul le vrai reste.
- [ ] **Step 7: README** — `npm run exemples` dans « Lancer en local ». **Commit** — `feat: programmes d'exemple et suppression en un bouton`

---

### Task 5: Écrans de l'inventaire

**Files:** Create `src/ecrans/programmes/Programmes.jsx`, `Filtres.jsx`, `Totaux.jsx`, `CarteProgramme.jsx`, `FicheProgramme.jsx`, `FormulaireProgramme.jsx` · Delete `src/ecrans/Programmes.jsx` · Modify `src/App.jsx`, `src/styles.css`

**Interfaces:**
- Consumes: Task 2 (`filtrerProgrammes`, `totauxInventaire`, `villesConnues`, `formaterGNF`, `lireMontant`, libellés), Task 3 (`erreursProgramme`), Task 4 (`useListe('programmes', 'nom')`, `ajouter` → id), `modifier`, `supprimer`, `annoncer`, `Dialogue`, `useSession().estEditrice`, `formaterDate`.
- Routes : `/programmes`, `/programmes/nouveau`, `/programmes/:id`, `/programmes/:id/modifier` (les deux dernières réservées à l'éditrice pour la modification ; un lecteur qui ouvre `/modifier` est renvoyé à la fiche).

- [ ] **Step 1: Liste** — titre « Programmes » ; bouton « + Ajouter un programme » (éditrice) ; champ « Rechercher (membre, programme, ville, quartier) » ;
  bouton « Filtres » (avec le nombre de filtres actifs) qui déplie `Filtres` : listes « Type », « Avancement », « Ville » (`villesConnues`), cases « Accès femmes / jeunes / diaspora », bouton « Effacer les filtres ».
  Filtres et recherche gardés dans l'URL (`useSearchParams`) pour revenir de la fiche sans les perdre.
  `Totaux` (sur la liste filtrée) : « 12 programmes · 1 480 logements · 320 livrés », puis répartition par type (libellé, programmes, logements).
  Téléphone : une `CarteProgramme` par programme (nom, membre, « ville — quartier », pastilles type et avancement, « 120 logements », « 150 000 000 à 300 000 000 GNF » ou « Prix non renseigné », badge « Exemple ») entièrement cliquable vers la fiche.
  PC (≥ 900 px) : tableau (Programme, Membre, Ville, Type, Logements, Prix, Avancement) dont chaque ligne mène à la fiche.
  Liste vide : « Aucun programme pour l'instant. » (+ bouton d'ajout) ; aucun résultat filtré : « Aucun programme ne correspond à votre recherche. » + « Effacer les filtres ».
- [ ] **Step 2: Fiche** — tous les champs en clair groupés (Le programme / Prix et financement / Accès / Contact et remarques) ; champs vides affichés « — » ; accès listés « Femmes, Jeunes » ou « Aucun accès particulier » ;
  « Modifier » et « Supprimer » (éditrice ; confirmation « Supprimer le programme « X » ? Cette action est définitive. » → retour liste + annonce « Programme supprimé ») ; lien « ← Retour à l'inventaire » (garde les filtres) ;
  id inconnu une fois la liste chargée → « Ce programme n'existe plus. » + lien retour.
- [ ] **Step 3: Formulaire** — page « Nouveau programme » / « Modifier le programme » ; 4 groupes (`<fieldset>` + `<legend>`) dans l'ordre de la fiche ; `type` et `avancement` en `<select>` avec une première option « Choisir… » ; logements en `inputMode="numeric"` ; prix en texte `inputMode="numeric"` reformatés avec séparateurs à la sortie du champ (`lireMontant` → `formaterGNF` sans « GNF ») ; date de livraison `type="date"` ; 3 cases d'accès.
  Enregistrer : `erreursProgramme` → messages sous chaque champ (`aria-describedby`, `aria-invalid`) + focus sur le premier champ en erreur + « Corrigez les champs signalés en rouge. » en haut ; sinon valeurs typées (textes `trim()`, prix `lireMontant`, logements entier, date ou `null`) → `ajouter`/`modifier` (sans toucher `exemple`) → navigation vers la fiche + `annoncer('Programme enregistré')`. « Annuler » revient sans écrire.
- [ ] **Step 4: Routes** dans `App.jsx` ; supprimer l'ancien `src/ecrans/Programmes.jsx`.
- [ ] **Step 5: Styles** (cartes, tableau, filtres, formulaire en groupes) ; cibles ≥ 48 px.
- [ ] **Step 6: Vérifier en vrai** (émulateurs + `init-donnees` + `exemples` + `npm run dev`) :
  1. 6 exemples listés avec badge ; totaux justes ; recherche « kaloum » et filtres (type, ville, accès) ; filtres conservés après aller-retour sur une fiche.
  2. Ajouter un programme complet avec « 1.500.000 » en prix min → fiche affiche « 1 500 000 GNF » ; prix min > max → message sous le champ, rien d'écrit.
  3. Modifier un exemple → le badge reste ; supprimer un programme → confirmation puis retour liste.
  4. Hors ligne (version `npm run apercu`) : ajouter un programme → visible tout de suite, présent après rechargement hors ligne, envoyé au retour du réseau.
  5. Lien vers un programme supprimé → « Ce programme n'existe plus. ».
  6. Compte `lecture` : aucun bouton d'ajout/modification ; `/programmes/x/modifier` renvoie à la fiche.
  Captures 360×800 et 1366×768 (liste, fiche, formulaire).
- [ ] **Step 7: Commit** — `feat: écrans de l'inventaire (liste, filtres, totaux, fiche, formulaire)`

---

### Task 6: Vérification de l'étape

- [ ] `npm test`, `npm run test:regles`, `npm run build` sans erreur ; taille gzip du JS principal (cible < 300 Ko — si dépassée, charger les écrans `programmes` à la demande avec `React.lazy`).
- [ ] Message à Tom : fait, comment vérifier (« 🟨 À TAPER »), décisions prises.
