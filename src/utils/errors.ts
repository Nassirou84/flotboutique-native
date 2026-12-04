// The backend answers `/mobile/auth/*` in English (or with a code such as `existing_email`).
const AUTH_MESSAGES: Record<string, string> = {
  'Invalid credentials': 'Adresse email ou mot de passe incorrect.',
  'Validation failed.': 'Vérifiez les informations saisies : email valide et mot de passe de 8 caractères minimum.',
  existing_email: 'Un compte existe déjà avec cette adresse email.',
  'Too many login attempts. Please try again later.': 'Trop de tentatives de connexion. Réessayez plus tard.',
  'Too many registration attempts. Please try again later.': 'Trop de tentatives d’inscription. Réessayez plus tard.',
  'Too many attempts. Please try again later.': 'Trop de tentatives. Réessayez plus tard.',
  'Too many requests. Please try again later.': 'Trop de demandes. Réessayez plus tard.',
  'Invalid or expired auth code': 'Code invalide ou expiré.',
  'User not found': 'Aucun compte ne correspond à cette adresse email.',
  'User not found.': 'Aucun compte ne correspond à cette adresse email.',
  // Device binding codes (DeviceController, RecoveryPinController, payment refusals).
  device_not_trusted: "Cet appareil n'est pas encore un appareil de confiance.",
  device_bootstrap_required: 'Cet appareil doit être confirmé par e-mail.',
  device_revoked: "Cet appareil a été bloqué sur votre compte. Payez depuis l'un de vos appareils de confiance.",
  device_proof_required: "Cet appareil n'a pas pu prouver son identité. Fermez puis rouvrez l'application et réessayez.",
  device_signature_invalid: "La vérification de sécurité de cet appareil a échoué. Réessayez.",
  device_proof_expired: "L'horloge de votre appareil semble incorrecte. Vérifiez la date et l'heure, puis réessayez.",
  device_proof_replayed: 'Cette requête a déjà été utilisée. Veuillez réessayer.',
  device_proof_incomplete: "La vérification de sécurité de cet appareil a échoué. Réessayez.",
  device_key_unknown: "La vérification de sécurité de cet appareil a échoué. Réessayez.",
  device_key_mismatch: "La vérification de sécurité de cet appareil a échoué. Réessayez.",
  device_trust_pending: "Cet appareil est dans sa période d'attente de sécurité.",
  device_not_key_bound: 'Cet appareil doit se connecter une fois avant de pouvoir être récupéré.',
  device_already_trusted: 'Cet appareil est déjà un appareil de confiance.',
  device_not_found: 'Appareil introuvable.',
  approver_device_not_trusted: 'Seul un appareil de confiance peut faire cela.',
  approval_from_trusted_device_required: "Approuvez cet appareil depuis l'un de vos appareils de confiance.",
  cannot_approve_own_device: "Un appareil ne peut pas s'approuver lui-même.",
  cannot_revoke_current_device: "Vous ne pouvez pas bloquer l'appareil que vous utilisez.",
  blocked_transaction_expired: 'Cette demande a expiré.',
  blocked_transaction_already_decided: 'Cette demande a déjà reçu une réponse.',
  blocked_transaction_not_found: "Cette demande n'existe plus.",
  invalid_or_expired_code: 'Code invalide ou expiré.',
  too_many_requests: 'Trop de tentatives. Patientez quelques minutes.',
  recovery_pin_invalid: 'Le code doit comporter exactement 6 chiffres.',
  recovery_pin_too_weak: 'Ce code est trop facile à deviner. Choisissez-en un autre.',
  refresh_token_device_mismatch: 'Votre session a expiré sur cet appareil. Reconnectez-vous.',
};

/** Extracts a readable message from whatever the API client rejected with. */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'string' && error) return AUTH_MESSAGES[error] ?? error;
  if (error && typeof error === 'object') {
    const e = error as { message?: unknown; detail?: unknown; error?: unknown; description?: unknown };
    for (const v of [e.detail, e.message, e.error, e.description]) {
      if (typeof v === 'string' && v) return AUTH_MESSAGES[v] ?? v;
    }
  }
  return fallback;
}
