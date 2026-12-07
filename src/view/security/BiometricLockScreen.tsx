import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/auth-provider';
import { colors } from '@/theme/colors';
import { notifyError } from '@/utils/notify';

const ICON = Platform.OS === 'ios' ? 'scan-outline' : 'finger-print-outline';
const LABEL = Platform.OS === 'ios' ? 'Face ID' : 'votre empreinte digitale';

/** Shown instead of the app once a restored session is waiting behind the user's biometric lock. */
export function BiometricLockScreen() {
  const { unlockWithBiometrics, logout } = useAuth();
  const [checking, setChecking] = useState(false);

  const unlock = async () => {
    setChecking(true);
    try {
      const success = await unlockWithBiometrics();
      if (!success) notifyError('Déverrouillage annulé ou impossible.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}>
        <View style={styles.icon}>
          <Ionicons name={ICON} size={40} color={colors.primary} />
        </View>
        <Text style={styles.title}>Flot Boutique est verrouillé</Text>
        <Text style={styles.subtitle}>Utilisez {LABEL} pour retrouver votre compte.</Text>

        <Pressable onPress={unlock} disabled={checking} style={styles.button} accessibilityRole="button">
          {checking ? (
            <ActivityIndicator color={colors.surface} />
          ) : (
            <>
              <Ionicons name={ICON} size={18} color={colors.surface} />
              <Text style={styles.buttonText}>Déverrouiller</Text>
            </>
          )}
        </Pressable>

        <Pressable onPress={logout} hitSlop={8} accessibilityRole="button">
          <Text style={styles.logout}>Se déconnecter</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 32 },
  icon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: { fontSize: 19, fontWeight: '700', color: colors.text, textAlign: 'center' },
  subtitle: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginBottom: 16 },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    minWidth: 200,
    borderRadius: 12,
    backgroundColor: colors.primary,
  },
  buttonText: { fontSize: 15, fontWeight: '700', color: colors.surface },
  logout: { marginTop: 20, fontSize: 14, fontWeight: '600', color: colors.textMuted },
});
