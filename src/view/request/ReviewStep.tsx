import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { PreferredContact, RequestPhoto } from '@/api/request/shopping-request';
import { colors } from '@/theme/colors';

import { CONTACT_METHODS, type RequestStep } from './constants';
import { RequestCard } from './RequestCard';

type Props = {
  images: RequestPhoto[];
  title: string;
  description: string;
  quantity: number;
  fullName: string;
  email: string;
  phone: string;
  preferredContact: PreferredContact;
  address: string;
  setStep: (step: RequestStep) => void;
};

function EditLink({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button">
      <Text style={styles.edit}>Modifier</Text>
    </Pressable>
  );
}

export function ReviewStep({ images, title, description, quantity, fullName, email, phone, preferredContact, address, setStep }: Props) {
  const methodLabel = CONTACT_METHODS.find((m) => m.value === preferredContact)?.label ?? preferredContact;

  return (
    <View style={styles.stack}>
      <RequestCard title="Article demandé" right={<EditLink onPress={() => setStep(1)} />}>
        {images.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.images}>
            {images.map((image) => (
              <Image key={image.uri} source={{ uri: image.uri }} style={styles.thumb} contentFit="cover" />
            ))}
          </ScrollView>
        ) : null}
        <Text style={styles.strong}>{title}</Text>
        <Text style={styles.text}>{description}</Text>
        <Text style={styles.muted}>Quantité souhaitée : {quantity}</Text>
      </RequestCard>

      <RequestCard title="Contact" right={<EditLink onPress={() => setStep(2)} />}>
        <Text style={styles.strong}>{fullName}</Text>
        <Text style={styles.text}>
          {email}
          {'\n'}
          {phone}
        </Text>
        <Text style={styles.text}>{address}</Text>
        <Text style={styles.muted}>Contact préféré : {methodLabel}</Text>
      </RequestCard>

      <Text style={styles.disclaimer}>
        Vos informations personnelles sont sécurisées et ne seront utilisées que pour vous contacter au sujet de cette demande.
      </Text>
    </View>
  );
}

const THUMB_SIZE = 72;

const styles = StyleSheet.create({
  stack: { gap: 16 },
  edit: { fontSize: 13, fontWeight: '800', color: colors.primary },
  strong: { fontSize: 15, fontWeight: '700', color: colors.text },
  text: { fontSize: 14, lineHeight: 20, color: colors.text },
  muted: { fontSize: 13, color: colors.textMuted },
  images: { gap: 8 },
  thumb: { width: THUMB_SIZE, height: THUMB_SIZE, borderRadius: 8 },
  disclaimer: { fontSize: 12, lineHeight: 17, textAlign: 'center', color: colors.textMuted },
});
