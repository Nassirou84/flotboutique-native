import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/auth-provider';
import { colors } from '@/theme/colors';
import { notifyError, notifySuccess } from '@/utils/notify';

const LABEL = Platform.OS === 'ios' ? 'Face ID' : 'votre empreinte digitale';

export function BiometricSettingsView() {
  const { user, loading, biometricAvailable, biometricEnabled, setBiometricEnabled, unlockWithBiometrics } = useAuth();
  // Shows the requested state right away while the prompt/save runs, then falls back to what it stored.
  const [pending, setPending] = useState<boolean | null>(null);

  if (!loading && !user) return <Redirect href="/compte" />;

  const enabled = pending ?? biometricEnabled;

  const toggle = async (value: boolean) => {
    if (value) {
      // Confirm the device can actually authenticate before relying on it to unlock the app later.
      const confirmed = await unlockWithBiometrics();
      if (!confirmed) {
        notifyError('Impossible de vous identifier. Réessayez.');
        return;
      }
    }
    setPending(value);
    try {
      await setBiometricEnabled(value);
      notifySuccess(value ? 'Déverrouillage biométrique activé.' : 'Déverrouillage biométrique désactivé.');
    } finally {
      setPending(null);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.navigate('/compte'))}
          hitSlop={8}
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel="Retour">
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>Verrouillage biométrique</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.toggleRow}>
            <View style={styles.icon}>
              <Ionicons name="finger-print" size={22} color={colors.primary} />
            </View>
            <View style={styles.toggleText}>
              <Text style={styles.cardTitle}>Déverrouillage par {LABEL}</Text>
              <Text style={[styles.status, enabled && styles.statusOn]}>{enabled ? 'Activé' : 'Désactivé'}</Text>
            </View>
            <Switch
              value={enabled}
              onValueChange={toggle}
              disabled={pending !== null || !biometricAvailable}
              trackColor={{ true: colors.primary }}
              accessibilityLabel={`Déverrouillage par ${LABEL}`}
            />
          </View>

          <Text style={styles.description}>
            Une fois activé, retrouvez votre compte au lancement de l’application avec {LABEL} au lieu de rester connecté
            sans vérification. Votre mot de passe n’est jamais enregistré sur l’appareil.
          </Text>

          {!biometricAvailable ? (
            <View style={styles.warning}>
              <Ionicons name="alert-circle-outline" size={16} color={colors.textMuted} />
              <Text style={styles.warningText}>
                Configurez {LABEL} dans les réglages de votre téléphone pour activer cette option.
              </Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, height: 56 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 20, fontWeight: '700', color: colors.text },
  content: { gap: 12, padding: 16, paddingBottom: 32 },
  card: {
    gap: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleText: { flex: 1, gap: 2 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  status: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  statusOn: { color: colors.green },
  description: { fontSize: 14, lineHeight: 20, color: colors.textMuted },
  warning: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 10,
    borderRadius: 8,
    backgroundColor: colors.background,
  },
  warningText: { flex: 1, fontSize: 13, color: colors.textMuted },
});
