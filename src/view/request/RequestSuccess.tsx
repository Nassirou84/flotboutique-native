import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { ShoppingRequest } from '@/api/request/shopping-request';
import { colors } from '@/theme/colors';
import { AuthButton } from '@/view/auth';

type Props = { request: ShoppingRequest };

export function RequestSuccess({ request }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.badge}>
        <Ionicons name="checkmark" size={40} color={colors.green} />
      </View>
      <Text style={styles.title}>Demande envoyée !</Text>
      <Text style={styles.subtitle}>
        Nous l’avons bien reçue et nous allons chercher « {request.title} » pour vous. Nous vous recontacterons à{' '}
        <Text style={styles.bold}>{request.email}</Text>.
      </Text>

      <View style={styles.receipt}>
        <View style={styles.reference}>
          <Text style={styles.referenceLabel}>RÉFÉRENCE</Text>
          <Text style={styles.referenceValue} selectable>
            {request.uid}
          </Text>
        </View>
        <View style={styles.line}>
          <Ionicons name="cube-outline" size={18} color={colors.textMuted} />
          <Text style={styles.lineText}>
            Quantité : <Text style={styles.bold}>{request.quantity}</Text>
          </Text>
        </View>
        <View style={styles.line}>
          <Ionicons name="location-outline" size={18} color={colors.textMuted} />
          <Text style={styles.lineText}>{request.address}</Text>
        </View>
      </View>

      <AuthButton label="Retour à l'accueil" icon="home-outline" onPress={() => router.replace('/')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, paddingTop: 48, gap: 16 },
  badge: {
    alignSelf: 'center',
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.greenSoft,
  },
  title: { fontSize: 24, fontWeight: '800', textAlign: 'center', color: colors.text },
  subtitle: { fontSize: 14.5, lineHeight: 22, textAlign: 'center', color: colors.textMuted },
  bold: { fontWeight: '700', color: colors.text },
  receipt: { gap: 12, padding: 16, borderRadius: 12, backgroundColor: colors.surface },
  reference: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  referenceLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5, color: colors.textMuted },
  referenceValue: { fontSize: 15, fontWeight: '800', color: colors.primary },
  line: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  lineText: { flex: 1, fontSize: 14, lineHeight: 20, color: colors.textMuted },
});
