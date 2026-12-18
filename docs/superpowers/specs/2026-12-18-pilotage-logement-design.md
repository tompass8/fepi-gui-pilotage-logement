# Pilotage Logement FEPI-GUI — document de conception

Date : 18/12/2026 · Auteur : Tom (avec Claude) · Statut : à valider

## 1. Intention

Halimatou DIAWARA, Vice-Présidente chargée des Programmes de logements et de l'Accès au logement à la
FEPI-GUI (Fédération Patronale de l'Immobilier de Guinée), pilote une mission d'un an : augmenter
l'offre de logements accessibles (revenus modestes et moyens) en entraînant les membres dans des
programmes concrets. Elle rend compte au Président et présente un point d'avancement à chaque Bureau
exécutif. Elle n'est pas informaticienne.

L'application lui sert à **savoir en un coup d'œil où elle en est**, à **tenir l'inventaire des
programmes des membres** et, plus tard, à suivre contacts, partenariats et réunions, puis à
**produire son point d'avancement en un clic**.

Elle l'utilise sur un **Samsung (Android, via Chrome)** et un **PC Windows (via Chrome ou Edge)**,
souvent avec une connexion lente ou coupée.

## 2. Objectifs, non-objectifs, anti-objectifs

**Objectifs**
- MVP : connexion, tableau de bord, feuille de route, inventaire des programmes, réglages.
- Puis, un module à la fois : contacts et partenaires, suivi des partenariats, réunions, rapports.
- Consultation **et saisie** hors ligne, envoi automatique au retour du réseau.
- Installable comme une application (PWA) sur Android et Windows.

**Non-objectifs**
- Pas de support iOS/Safari spécifique.
- Pas d'inscription publique : les comptes sont créés par Tom.
- Pas de multi-éditrices simultanées : une seule personne écrit (elle) ; les autres lisent (plus tard).
- Pas de serveur à maintenir (pas de backend maison).

**Anti-objectifs** (échec même si « ça marche »)
- Elle perd une saisie faite hors ligne.
- Elle doit comprendre un mot technique (« synchronisation », « cache », « erreur 403 »…) pour s'en servir.
- L'appli ne s'ouvre pas sans réseau.
- Un compte en lecture seule peut modifier quelque chose, ou quelqu'un sans compte voit les données.
- Le projet coûte de l'argent ou demande à Tom un entretien régulier.

## 3. Contraintes

- Français partout, montants en **GNF** (sans décimales, format « 1 500 000 GNF »), fuseau
  **Africa/Conakry** (UTC+0, sans heure d'été). Dates affichées « 27 nov. 2026 ».
- Mobile d'abord : largeur de référence 360 px ; PC 1366×768.
- Gros boutons (cible tactile ≥ 48 px), texte de base 18 px, contrastes AA, peu de clics.
- Chaque action importante a un message clair (« Programme enregistré »), chaque suppression une
  confirmation (« Supprimer le programme « X » ? Cette action est définitive. »).
- Gratuit (forfait Firebase Spark), maintenable par Tom seul.
- Appli légère : chargement initial visé < 300 Ko compressés (hors police).

## 4. Approches envisagées

| Approche | Pour | Contre |
|---|---|---|
| **1. React (Vite) + Firebase (Firestore + Authentication)** — **choisie** | Hors-ligne avec saisie intégré (file d'envoi native) ; forfait gratuit sans mise en pause ; auth email/mot de passe incluse ; règles de sécurité testables à l'émulateur | Pas de SQL ; dépendance à Google (compensée par l'export complet) |
| 2. React (Vite) + Supabase + Dexie | Vrai SQL (Postgres), formateur | Synchronisation hors ligne à écrire et maintenir soi-même ; projet gratuit mis en pause après 7 jours d'inactivité |
| 3. Supabase + PowerSync | Synchro robuste | Service de plus à configurer et surveiller : trop lourd pour une utilisatrice |

Choix de Tom : approche 1 (non contestée après proposition). Next.js écarté : le rendu serveur
complique le hors-ligne ; une appli Vite statique se charge une fois puis tourne dans l'appareil.

## 5. Décisions prises avec Tom

- Hors ligne : **consulter et saisir** (créer une fiche, cocher une tâche…), envoi au retour du réseau.
- Appareils : Android via Chrome, Windows via Chrome ou Edge ; rien de spécifique iOS.
- **Écran « Installer l'application »** au premier lancement ; si le navigateur est Samsung Internet,
  message « Pour installer l'application, ouvrez ce lien dans Chrome » + bouton « Copier le lien ».
- **Service worker** qui met l'appli en cache (sinon pas d'ouverture hors ligne). Première connexion
  sur chaque appareil : réseau obligatoire.
- **Stockage persistant** demandé (`navigator.storage.persist()`).
- **Région Firestore : `europe-west9` (Paris)** — confirmée par Tom ; définitive. Vérifier qu'elle
  reste dans le forfait gratuit Spark avant de créer le vrai projet (étape 5).
- **Sauvegardes** : bouton « Exporter toutes mes données » (JSON) + script de restauration pour Tom.
- **Rôles stockés dans la base** (`editrice` / `lecture`) ; **règles de sécurité testées dans
  l'émulateur Firebase** avant toute mise en ligne.
- **Tous les calculs dans un seul fichier** (`src/lib/calculs.js`), testé.
- **Date de début de mission : 27/11/2026** (élection au Bureau exécutif), modifiable dans les
  réglages ; **toutes les échéances se recalculent** quand elle change.
- Données de démonstration clairement marquées, supprimables.
- Tests d'affichage sur écran Android (360×800) et PC (1366×768).
- README en français : lancer, déployer, guide d'utilisation pour elle.

## 6. Architecture

```
 Téléphone / PC (Chrome, Edge)
 ┌──────────────────────────────────────────────┐
 │ Appli React (Vite)  ← mise en cache par le    │
 │                       service worker (PWA)    │
 │   écrans ──► src/lib/donnees.js ──► Firestore SDK
 │   écrans ──► src/lib/calculs.js (pur, testé)  │
 │              Cache Firestore (IndexedDB)      │  ← stockage persistant
 │              + écritures en attente           │
 └───────────────────────┬──────────────────────┘
                         │ au retour du réseau
                 Firebase (projet Spark)
                 ├─ Authentication (email + mot de passe)
                 ├─ Firestore europe-west9 + règles de sécurité
                 └─ Hosting (site statique)
```

**Pile technique**
- **Vite + React + JavaScript** (pas TypeScript : plus simple à relire pour Tom ; les tests et
  la validation compensent). — *choix de Claude*
- **react-router** pour la navigation, **lucide-react** pour les icônes. CSS simple avec variables
  (pas de framework UI lourd). Aucune librairie de dates : `Intl.DateTimeFormat` / `Intl.NumberFormat`
  avec `timeZone: 'Africa/Conakry'` dans un petit module `src/lib/format.js`.
- **Firebase JS SDK modulaire** : `initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })`
  (le PC peut avoir plusieurs onglets ouverts).
- **vite-plugin-pwa** (Workbox) : précache de l'appli, manifeste (nom « Logement FEPI-GUI »,
  icônes, `display: standalone`, `lang: fr`), mise à jour avec bandeau
  « Une nouvelle version est disponible — Mettre à jour ».
- **Hébergement : Firebase Hosting** (même projet, même outil en ligne de commande, gratuit) plutôt
  que Vercel : un compte et un outil de moins. — *choix de Claude*
- Tests : **Vitest** (calculs, format), **@firebase/rules-unit-testing** + émulateur (règles),
  contrôles visuels en navigateur automatisé (Playwright) aux deux tailles d'écran.
  Prérequis : **Java 25** installé (exigé par firebase-tools 16) (l'émulateur Firestore en a besoin).
- Versions figées dans `package.json` (pas de `^`), projet sous Git, aucun secret commité
  (la configuration Web Firebase n'est pas secrète ; la clé de compte de service des scripts l'est
  → `.gitignore`).

### Règles du hors-ligne (pour le développeur)
- **Ne jamais attendre (`await`) une écriture Firestore pour mettre à jour l'écran** : hors ligne,
  la promesse ne se résout qu'au retour du réseau. L'écran se met à jour par les écouteurs
  `onSnapshot` (écriture locale immédiate). Le message « Programme enregistré » s'affiche tout de suite.
- Les écouteurs utilisent `includeMetadataChanges` pour savoir s'il reste des écritures en attente
  (`hasPendingWrites`) → bandeau d'état unique :
  - hors ligne : « Hors ligne — vos modifications seront envoyées au retour du réseau » ;
  - en ligne avec envois en attente : « Envoi de vos modifications… » ;
  - sinon : rien (ou « Tout est à jour » 3 s après un envoi).
- Identifiants des nouveaux documents générés côté client (`doc(collection(...))`), dates de
  création/modification en `serverTimestamp()`.
- Connexion : Firebase Auth garde la session hors ligne ; `onAuthStateChanged` renvoie l'utilisatrice
  en cache. Si elle n'a jamais été connectée sur l'appareil et qu'il n'y a pas de réseau :
  « La première connexion demande internet. Réessayez quand vous avez du réseau. »
- Au démarrage : `navigator.storage.persist()` (résultat ignoré silencieusement s'il est refusé).

## 7. Modèle de données (Firestore)

Conventions : dates sans heure en texte `AAAA-MM-JJ` ; montants en nombres entiers GNF ; énumérations
stockées en codes courts, libellés en français dans `src/lib/libelles.js` ; chaque document éditable
porte `creeLe`, `modifieLe` (horodatage serveur) et, pour les données d'exemple, `exemple: true`.

**`utilisateurs/{uid}`** — créé par Tom (script ou console), jamais par l'appli
- `nom` (texte), `role` : `editrice` | `lecture`

**`parametres/mission`** — document unique
- `dateDebut` : `2026-11-27`

**`phases/{id}`** — 5 documents préremplis, non supprimables
- `ordre` (0–4), `nom`, `periode` (texte d'affichage, ex. « 0 – 3 mois »), `livrable` (texte),
  `debutJours`, `finJours` (entiers, décalages depuis `dateDebut`)

**`taches/{id}`**
- `phaseId`, `libelle` (obligatoire), `faite` (booléen), `echeanceJours` (entier ou `null`),
  `ordre`, `faiteLe` (date ou `null`)

**`jalons/{id}`**
- `phaseId`, `libelle`, `statut` : `pas_commence` | `en_cours` | `fait`, `echeanceJours` (entier), `ordre`

**Échéances relatives** — *choix de Claude* : toute échéance est stockée en **nombre de jours après
la date de début**. L'écran affiche `dateDebut + jours`. Quand elle choisit une date dans le
calendrier, l'appli enregistre l'écart correspondant. Changer la date de début décale donc
**toutes** les échéances (y compris celles modifiées à la main), sans réécrire un seul document.

**`programmes/{id}`**
- `membre` (entreprise, obligatoire), `nom` (obligatoire), `ville` (obligatoire), `quartier`
- `type` : `social` | `economique` | `moyen_standing` | `standing` (obligatoire)
- `nbLogements` (entier ≥ 1, obligatoire)
- `prixMin`, `prixMax` (entiers GNF ≥ 0, facultatifs ; si les deux sont remplis, min ≤ max)
- `avancement` : `en_projet` | `terrain_acquis` | `en_construction` | `livre` (obligatoire)
- `financement` (texte libre, ex. « Fonds propres + prêt bancaire »)
- `dateLivraison` (date ou vide)
- `accesFemmes`, `accesJeunes`, `accesDiaspora` (booléens : « le programme prévoit un accès
  facilité ») — *choix de Claude* ; les détails vont dans `remarques`
- `contact` (texte libre : nom + téléphone ; relié à l'annuaire quand le module Contacts existera)
- `remarques` (texte long)

**Modules suivants** (esquisse, détaillés à leur tour) : `contacts` (+ sous-collection `echanges`,
`dernierContact`, `relanceLe`), `partenariats` (`etape` : identifie / discussion / negociation /
signe / abandonne, lien contact), `reunions` (date, type, participants, compte rendu, décisions ;
chaque action à suivre crée une `taches` avec `reunionId` — d'où une phase « Hors feuille de route »
ou un champ `phaseId: null` à décider à ce moment-là).

### Règles de sécurité (principe)
- Lecture : utilisatrice connectée **et** document `utilisateurs/{uid}` existant.
- Écriture : rôle `editrice` uniquement ; `utilisateurs` en lecture de son propre document, aucune
  écriture depuis l'appli ; `phases` : pas de création ni suppression.
- Validation côté règles : champs obligatoires, types, énumérations, `nbLogements ≥ 1`,
  `prixMin ≤ prixMax`, pas de champ inconnu.
- Tests à l'émulateur couvrant au minimum : anonyme refusé en lecture ; compte sans fiche
  `utilisateurs` refusé ; `lecture` peut lire, ne peut rien écrire ; `editrice` peut créer un
  programme valide, pas un programme invalide ; personne ne peut changer son propre rôle.

## 8. Calculs (`src/lib/calculs.js`, fonctions pures)

- **Avancement d'une phase** = tâches cochées / tâches de la phase (0 % si aucune tâche).
- **Avancement global** = toutes les tâches cochées / toutes les tâches. — *choix de Claude* :
  les jalons sont comptés à part, pour ne pas mélanger « travail fait » et « résultat obtenu ».
- **Jalons atteints** = jalons `fait` / total.
- **Prochain jalon** = jalon non `fait` à l'échéance la plus proche (même dépassée — affiché alors
  « en retard de N jours » en rouge).
- **Phase en cours** — les phases se chevauchent (Démarrage ⊂ Phase 1, Phase 4 ⊂ Phase 3), donc
  *choix de Claude* : parmi les phases qui contiennent aujourd'hui (fuseau Conakry), la première
  (par `ordre`) qui a encore des tâches non cochées ; si toutes sont terminées, la dernière par
  `ordre`. Avant le début → Démarrage ; après la fin → Phase 4. Exemple : à J+21 avec le Démarrage
  fini à 100 %, la phase en cours est la Phase 1 (comme sur la maquette de l'accueil).
- **Inventaire** : nombre de programmes, total de logements, répartition par type et par avancement,
  logements livrés, calculés sur la liste **filtrée**.
- Plus tard : partenariats signés, relances de la semaine (lundi–dimanche, fuseau Conakry).

## 9. Écrans du MVP

Navigation : barre en bas sur téléphone (**Accueil · Feuille de route · Programmes · Réglages**),
barre latérale sur PC. Bandeau d'état hors ligne en haut. Utilisatrice `lecture` : boutons
d'ajout/modification masqués.

1. **Connexion** — email, mot de passe, « Se connecter », « Mot de passe oublié ? » (email de
   réinitialisation Firebase, modèle en français).
2. **Installer l'application** — après la première connexion, si l'appli n'est pas installée :
   explication en une phrase + gros bouton « Installer » (événement `beforeinstallprompt`) +
   « Plus tard ». Cas Samsung Internet : message + « Copier le lien ». Ne réapparaît pas une fois
   installée ; accessible aussi depuis Réglages.
3. **Accueil (tableau de bord)**
   ```
   ┌──────────────────────────────┐
   │ Bonjour Halimatou            │
   │ Phase 1 · Faire connaissance │
   │ ███████░░░░░░  42 %  global  │
   ├──────────────────────────────┤
   │ Prochain jalon               │
   │ Inventaire des programmes    │
   │ 27 févr. 2027 · dans 71 j    │
   ├──────────────┬───────────────┤
   │ Jalons  1/7  │ Programmes 12 │
   │              │ 1 480 logts   │
   ├──────────────┴───────────────┤
   │ Démarrage   ██████████ 100 % │
   │ Phase 1     ████░░░░░░  40 % │
   │ Phase 2     ░░░░░░░░░░   0 % │
   │ …                            │
   └──────────────────────────────┘
   ```
   Chaque bloc mène à l'écran correspondant. Les tuiles « Partenariats signés » et « Relances
   cette semaine » **apparaissent quand leurs modules existent** (pas de tuile vide) — *choix de Claude*.
4. **Feuille de route** — les 5 phases en accordéon (la phase en cours ouverte), chacune avec
   période en dates réelles, livrable, barre d'avancement, **tâches à cocher** (un toucher = coché,
   avec annulation possible 5 s « Tâche cochée — Annuler »), ajout/modification/suppression de tâche,
   **jalons** avec pastille de statut (Pas commencé / En cours / Fait) et échéance modifiable.
   Ce qu'elle peut modifier — *choix de Claude* : tâches et jalons entièrement (ajouter, renommer,
   changer statut/échéance, supprimer avec confirmation) ; pour une phase, son nom, son livrable et
   ses dates de début/fin (bouton « Modifier la phase »), mais pas la créer ni la supprimer. Les règles
   de sécurité autorisent exactement ces champs.
5. **Programmes (inventaire)** — recherche (membre, nom, ville, quartier), filtres (type, avancement,
   ville, accès femmes/jeunes/diaspora) dans un panneau, totaux en haut, liste en cartes sur téléphone
   et en tableau sur PC, bouton « + Ajouter un programme ». Badge « Exemple » sur les fiches de démo.
6. **Fiche programme** — lecture claire ; « Modifier » ouvre le formulaire (champs groupés :
   Le programme / Prix et financement / Accès / Contact et remarques), montants saisis avec
   séparateurs de milliers, erreurs en clair (« Le prix minimum doit être inférieur au prix maximum »).
   « Supprimer » avec confirmation.
7. **Réglages** — date de début de mission (avec rappel « Toutes les échéances seront décalées »
   et confirmation), « Exporter toutes mes données » (fichier `fepi-gui-sauvegarde-AAAA-MM-JJ.json`),
   « Supprimer les données d'exemple » (confirmation, affiche le nombre de fiches concernées),
   « Installer l'application », état « Dernière mise à jour », « Se déconnecter ».

## 10. Contenu prérempli

Créé par un **script d'initialisation** (`npm run init-donnees`, Node + firebase-admin), lancé par Tom
une fois sur l'émulateur puis sur la vraie base ; il refuse de tourner si `parametres/mission` existe
déjà (pas de doublon). — *choix de Claude* : un script plutôt qu'un préremplissage par l'appli, pour
éviter qu'un téléphone et un PC hors ligne créent chacun leur copie.

Les phases viennent de la feuille de route de Tom ; les tâches et dates proposées ci-dessous sont des
**propositions de Claude, réelles et modifiables** (pas des données d'exemple).

| Phase | Jours | Tâches proposées | Jalons (échéance) |
|---|---|---|---|
| Démarrage (30 premiers jours) | 0–30 | Cadrer la mission avec le Président · Constituer la commission Logement (4 à 6 membres) · Réunion de lancement avec les VP Financement, Promotion immobilière et Foncier · Préparer le questionnaire d'inventaire · Présenter la feuille de route au Bureau | Feuille de route présentée au Bureau (J+30) |
| Phase 1 — Faire connaissance et compter | 0–92 | Envoyer le questionnaire aux membres · Relancer les membres sans réponse · Saisir les programmes dans l'inventaire · Premier rendez-vous au ministère de l'Habitat | Inventaire des programmes des membres (J+92) |
| Phase 2 — Comprendre le terrain | 92–181 | Rencontrer banques et microfinance · Rencontrer les grands employeurs · Rencontrer les associations de locataires · Recueillir les données sur la demande · Rédiger l'état des lieux | État des lieux de l'offre et de la demande (J+181) |
| Phase 3 — Passer aux projets | 181–365 | Choisir les programmes prioritaires · Monter les dossiers de programmes · Présenter les dossiers à l'État et aux bailleurs · Organiser portes ouvertes ou salon de l'habitat | Dossiers présentés à l'État et aux bailleurs (J+300) · Portes ouvertes ou salon organisé (J+330) |
| Phase 4 — Signer et faire le bilan | 300–365 | Négocier un partenariat employeur ou bancaire · Rédiger le bilan · Présenter le bilan à l'Assemblée générale | Au moins 1 partenariat signé (J+365) · Bilan écrit pour l'AG (J+365) |

Avec le 27/11/2026 : J+30 = 27/12/2026, J+92 = 27/02/2027, J+181 = 27/05/2027, J+365 = 27/11/2027.

**Données d'exemple** : 6 programmes fictifs (Conakry — Kaloum, Ratoma, Matoto ; Kindia ; Boké),
mélangeant types et avancements, membres nommés « [Exemple] Société … », `exemple: true`.
Aucune tâche cochée d'exemple (la feuille de route est la vraie).

## 11. Sauvegarde et restauration

- « Exporter toutes mes données » : lit toutes les collections (depuis le cache si hors ligne, avec
  l'avertissement « Export fait sans réseau : les dernières modifications d'un autre appareil peuvent
  manquer ») et télécharge un JSON `{ version: 1, exporteLe, collections: { … } }`.
- `npm run restaurer -- fichier.json` (Node + firebase-admin, pour Tom) — **décision de Tom :
  remplacer**. La base redevient exactement le contenu du fichier : (1) le script exporte d'abord
  l'état actuel dans `sauvegarde-avant-restauration-AAAA-MM-JJ-HHmm.json` et s'arrête si cet export
  échoue ; (2) il affiche le nombre de documents à supprimer et à écrire, et demande de taper
  « RESTAURER » ; (3) il vide les collections de données (sauf `utilisateurs`) puis réécrit les
  documents avec leurs identifiants d'origine. Testé sur l'émulateur.
- README : conseiller un export par mois, rangé dans un dossier sûr.

## 12. Plan de développement (MVP)

Chaque étape se termine par un test en local (émulateurs Firebase + `npm run dev`), un contrôle
visuel aux deux tailles d'écran, et quelques lignes pour Tom : ce qui a été fait, comment le vérifier.

1. **Socle** — projet Vite, Git, émulateurs (Auth + Firestore), Firebase initialisé avec cache
   persistant, PWA (service worker, manifeste, icônes), connexion / déconnexion, navigation,
   bandeau hors ligne, `storage.persist()`, règles de sécurité + leurs tests.
2. **Feuille de route** — script d'initialisation, réglage de la date de début, écran feuille de
   route complet, `calculs.js` (avancements, prochain jalon, phase en cours) avec tests.
3. **Inventaire** — liste, recherche, filtres, totaux, fiche, formulaire, validation, données d'exemple.
4. **Tableau de bord** — branché sur `calculs.js`.
5. **Finitions MVP** — écran d'installation (dont Samsung Internet), export JSON + script de
   restauration, suppression des exemples, création du vrai projet Firebase (région Paris),
   déploiement Firebase Hosting, README (lancer, déployer, guide pour Halimatou).

Puis, chacun avec son propre petit cycle conception → plan → test : **Contacts et partenaires**,
**Suivi des partenariats** (colonnes), **Réunions** (actions → tâches), **Rapports** (point
d'avancement PDF via une page d'impression « Enregistrer en PDF » du navigateur — léger, sans
librairie ; export Excel/CSV de l'inventaire avec SheetJS chargé à la demande).

## 13. Laissé au développeur

- Palette, typographie et détails visuels (dans le respect des contraintes de lisibilité).
- Découpage exact des composants et des fichiers, hors `calculs.js`, `format.js`, `libelles.js`,
  `donnees.js`.
- Icônes de l'application (une maison stylisée aux couleurs choisies).
- Textes exacts des messages, tant qu'ils restent sans jargon.
