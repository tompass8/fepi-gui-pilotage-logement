// Traduit les codes d'erreur Firebase en phrases simples, en français.
const IDENTIFIANTS_FAUX = 'Email ou mot de passe incorrect.';

const MESSAGES = {
  'auth/invalid-credential': IDENTIFIANTS_FAUX,
  'auth/wrong-password': IDENTIFIANTS_FAUX,
  'auth/user-not-found': IDENTIFIANTS_FAUX,
  'auth/invalid-email': "Cette adresse email n'est pas valide.",
  'auth/missing-email': "Cette adresse email n'est pas valide.",
  'auth/too-many-requests': "Trop d'essais. Patientez quelques minutes, puis réessayez.",
  'auth/network-request-failed':
    'Pas de connexion internet. La première connexion demande internet. Réessayez quand vous avez du réseau.',
  'auth/missing-password': 'Saisissez votre mot de passe.',
};

export function messageErreur(code) {
  return MESSAGES[code] ?? 'Une erreur est survenue. Réessayez.';
}
