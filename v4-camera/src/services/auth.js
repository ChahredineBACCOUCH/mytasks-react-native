// =====================================================================
//  COMPTES : mot de passe "haché" et petites règles
// =====================================================================
//  On n'enregistre JAMAIS le mot de passe lui-même : on enregistre son
//  empreinte SHA-256 (expo-crypto). À la connexion, on recalcule
//  l'empreinte du mot de passe tapé et on compare.
//  L'identifiant est ajouté au mot de passe ("sel" simple) : deux
//  personnes avec le même mot de passe n'ont pas la même empreinte.

import * as Crypto from 'expo-crypto';

export async function hashPassword(username, password) {
  return await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, username + ':' + password);
}

// "  Sara " -> "sara" (l'identifiant est toujours en minuscules)
export function cleanUsername(username) {
  return username.trim().toLowerCase();
}

// Ce qu'on garde d'un utilisateur dans l'appli (jamais l'empreinte)
export function publicUser(user) {
  return { id: user.id, username: user.username, name: user.name };
}

// Vérifie le formulaire d'inscription. Retourne un message d'erreur ou ''.
export function checkRegistration(name, username, password, confirm) {
  if (name.trim() === '') return 'Le nom est obligatoire.';
  if (!/^[a-z0-9._-]{3,20}$/.test(cleanUsername(username))) {
    return "L'identifiant doit faire 3 à 20 caractères : lettres, chiffres, . _ -";
  }
  if (password.length < 4) return 'Le mot de passe doit faire au moins 4 caractères.';
  if (password !== confirm) return 'Les deux mots de passe sont différents.';
  return '';
}
