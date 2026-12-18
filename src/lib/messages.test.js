import { expect, test } from 'vitest';
import { messageErreur } from './messages.js';

test('identifiants faux : un seul message, sans dire lequel est faux', () => {
  expect(messageErreur('auth/invalid-credential')).toBe('Email ou mot de passe incorrect.');
  expect(messageErreur('auth/wrong-password')).toBe('Email ou mot de passe incorrect.');
  expect(messageErreur('auth/user-not-found')).toBe('Email ou mot de passe incorrect.');
});

test('email mal écrit', () => {
  expect(messageErreur('auth/invalid-email')).toBe("Cette adresse email n'est pas valide.");
});

test('trop de tentatives', () => {
  expect(messageErreur('auth/too-many-requests')).toBe("Trop d'essais. Patientez quelques minutes, puis réessayez.");
});

test('pas de réseau à la première connexion', () => {
  expect(messageErreur('auth/network-request-failed')).toBe(
    'Pas de connexion internet. La première connexion demande internet. Réessayez quand vous avez du réseau.',
  );
});

test('mot de passe vide', () => {
  expect(messageErreur('auth/missing-password')).toBe('Saisissez votre mot de passe.');
});

test('erreur inconnue : message générique', () => {
  expect(messageErreur('nimporte-quoi')).toBe('Une erreur est survenue. Réessayez.');
});
