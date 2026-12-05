import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { PreferredContact } from '@/api/request/shopping-request';
import { colors } from '@/theme/colors';
import { AuthField } from '@/view/auth';

import { CONTACT_METHODS, type ContactErrors } from './constants';
import { RequestCard } from './RequestCard';
import { RequestOptionRow } from './RequestOptionRow';

type Props = {
  fullName: string;
  onChangeFullName: (fullName: string) => void;
  email: string;
  onChangeEmail: (email: string) => void;
  phone: string;
  onChangePhone: (phone: string) => void;
  preferredContact: PreferredContact;
  onChangePreferredContact: (preferredContact: PreferredContact) => void;
  address: string;
  onChangeAddress: (address: string) => void;
  errors: ContactErrors;
};

export function ContactStep({
  fullName,
  onChangeFullName,
  email,
  onChangeEmail,
  phone,
  onChangePhone,
  preferredContact,
  onChangePreferredContact,
  address,
  onChangeAddress,
  errors,
}: Props) {
  return (
    <View style={styles.stack}>
      <RequestCard title="Détails de contact" subtitle="Vos informations ne servent qu'à vous recontacter au sujet de cette demande.">
        <AuthField
          variant="plain"
          label="Nom complet"
          value={fullName}
          onChangeText={onChangeFullName}
          placeholder="ex. John Doe"
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          returnKeyType="next"
          error={errors.fullName}
          left={<Ionicons name="person-outline" size={18} color={colors.textMuted} />}
        />
        <AuthField
          variant="plain"
          label="Adresse e-mail"
          value={email}
          onChangeText={onChangeEmail}
          placeholder="ex. john@doe.com"
          keyboardType="email-address"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          error={errors.email}
          left={<Ionicons name="mail-outline" size={18} color={colors.textMuted} />}
        />
        <AuthField
          variant="plain"
          label="Numéro de téléphone"
          value={phone}
          onChangeText={onChangePhone}
          placeholder="ex. +225 00 00 00 00 00"
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          returnKeyType="next"
          error={errors.phone}
          left={<Ionicons name="call-outline" size={18} color={colors.textMuted} />}
        />
        <AuthField
          variant="plain"
          label="Adresse de livraison"
          value={address}
          onChangeText={onChangeAddress}
          placeholder="Rue, Commune, Ville"
          autoCapitalize="words"
          textContentType="fullStreetAddress"
          returnKeyType="done"
          error={errors.address}
          left={<Ionicons name="location-outline" size={18} color={colors.textMuted} />}
        />
      </RequestCard>

      <RequestCard title="Méthode de contact préférée">
        <View style={styles.methods}>
          {CONTACT_METHODS.map((method) => (
            <RequestOptionRow
              key={method.value}
              icon={method.icon}
              title={method.label}
              selected={preferredContact === method.value}
              onPress={() => onChangePreferredContact(method.value)}
            />
          ))}
        </View>
      </RequestCard>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  methods: { flexDirection: 'row', gap: 8 },
});
