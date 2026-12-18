# Logement FEPI-GUI — application de pilotage

Application de suivi de la mission Logement de la FEPI-GUI (PWA React + Firebase).
Le README complet (déploiement, guide d'utilisation) arrive à l'étape 5.

## Prérequis

- Node.js 26
- Java 25 (exigé par l'émulateur Firebase) : `winget install EclipseAdoptium.Temurin.25.JDK`

## Lancer en local

```
npm install
npm run emulateurs     # terminal 1 : base de données et connexion locales (interface : http://localhost:4000)
npm run dev            # terminal 2 : l'application sur http://localhost:5173
```

Les données des émulateurs sont gardées dans `.emulateurs/` quand on les arrête avec Ctrl+C.

## Tests

```
npm test               # calculs et logique de l'appli
npm run test:regles    # règles de sécurité (lance l'émulateur tout seul)
```
