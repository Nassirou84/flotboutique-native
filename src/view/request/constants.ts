import type { PreferredContact } from '@/api/request/shopping-request';

export type RequestStep = 1 | 2 | 3;

export const REQUEST_STEPS: { step: RequestStep; label: string }[] = [
  { step: 1, label: 'Article' },
  { step: 2, label: 'Contact' },
  { step: 3, label: 'Confirmation' },
];

export const CONTACT_METHODS: { value: PreferredContact; icon: 'mail-outline' | 'chatbubble-outline' | 'logo-whatsapp'; label: string }[] = [
  { value: 'email', icon: 'mail-outline', label: 'E-mail' },
  { value: 'sms', icon: 'chatbubble-outline', label: 'SMS' },
  { value: 'whatsapp', icon: 'logo-whatsapp', label: 'WhatsApp' },
];

export const MAX_IMAGES = 5;

export type ItemErrors = { title?: string; description?: string; images?: string };
export type ContactErrors = { fullName?: string; email?: string; phone?: string; address?: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateItem = (title: string, description: string, imageCount: number): ItemErrors => {
  const errors: ItemErrors = {};
  if (!title.trim()) errors.title = 'Veuillez entrer un titre pour votre requête.';
  if (!description.trim()) errors.description = 'Veuillez fournir une description détaillée (taille, couleur, etc.).';
  if (imageCount === 0) errors.images = 'Veuillez ajouter au moins une image.';
  return errors;
};

export const validateContact = (fullName: string, email: string, phone: string, address: string): ContactErrors => {
  const errors: ContactErrors = {};
  if (!fullName.trim()) errors.fullName = 'Veuillez entrer votre nom complet.';
  if (!email.trim()) errors.email = 'Veuillez entrer votre adresse e-mail.';
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Veuillez entrer une adresse e-mail valide.';
  // The API requires a phone number regardless of the preferred contact method.
  if (!phone.trim()) errors.phone = 'Veuillez entrer votre numéro de téléphone.';
  if (!address.trim()) errors.address = 'Veuillez entrer votre adresse de livraison.';
  return errors;
};
