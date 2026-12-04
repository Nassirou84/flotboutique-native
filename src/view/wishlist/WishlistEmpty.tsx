import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

type Props = { signedIn: boolean };

export function WishlistEmpty({ signedIn }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.icon}>
        <Ionicons name="heart-outline" size={32} color={colors.textMuted} />
      </View>
      <Text style={styles.title}>{signedIn ? 'Votre liste de souhaits est vide' : 'Connectez-vous pour votre liste de souhaits'}</Text>
      <Text style={styles.text}>
        {signedIn
          ? 'Ajoutez des articles à votre liste de souhaits pour suivre vos produits préférés.'
          : 'Enregistrez vos produits préférés et retrouvez-les sur tous vos appareils.'}
      </Text>
      <Pressable
        onPress={() => router.navigate(signedIn ? '/catalogue' : '/connexion')}
        style={styles.cta}
        accessibilityRole="button">
        <Text style={styles.ctaText}>{signedIn ? 'Parcourir les produits' : 'Se connecter'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, padding: 32 },
  icon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.chipBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 16, fontWeight: '700', color: colors.text, textAlign: 'center' },
  text: { maxWidth: 260, marginBottom: 20, fontSize: 12, lineHeight: 17, textAlign: 'center', color: colors.textMuted },
  cta: { height: 40, paddingHorizontal: 24, borderRadius: 8, backgroundColor: colors.primary, justifyContent: 'center' },
  ctaText: { fontSize: 12, fontWeight: '600', color: '#fff' },
});
