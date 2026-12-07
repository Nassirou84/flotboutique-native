import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/auth/auth-provider';
import { shouldOfferBiometricLogin } from '@/auth/biometricLogin';
import { colors } from '@/theme/colors';
import { notifyError } from '@/utils/notify';

const ICON = Platform.OS === 'ios' ? 'scan-outline' : 'finger-print-outline';
const LABEL = Platform.OS === 'ios' ? 'Face ID' : 'votre empreinte digitale';

/** One-time prompt shown right after an interactive sign-in, offering to turn on biometric login. */
export function BiometricEnrollPrompt() {
  const {
    user,
    justAuthenticated,
    pendingPassword,
    biometricAvailable,
    biometricEnabled,
    unlockWithBiometrics,
    setBiometricEnabled,
    acknowledgeJustAuthenticated,
  } = useAuth();
  const [checking, setChecking] = useState(false);

  // No password means this sign-in didn't go through the password form (e.g. Google): nothing to store yet.
  const visible = !!pendingPassword && shouldOfferBiometricLogin({ justAuthenticated, biometricAvailable, biometricEnabled });

  const accept = async () => {
    if (!user?.email || !pendingPassword) return;
    setChecking(true);
    try {
      // Confirm the device can actually authenticate before relying on it to log back in later.
      const confirmed = await unlockWithBiometrics();
      if (!confirmed) {
        notifyError('Impossible de vous identifier. Réessayez depuis les réglages du compte.');
        return;
      }
      await setBiometricEnabled(true, { email: user.email, password: pendingPassword });
    } finally {
      setChecking(false);
      acknowledgeJustAuthenticated();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={acknowledgeJustAuthenticated}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.icon}>
            <Ionicons name={ICON} size={32} color={colors.primary} />
          </View>
          <Text style={styles.title}>Activer la connexion biométrique ?</Text>
          <Text style={styles.subtitle}>La prochaine fois, reconnectez-vous avec {LABEL} au lieu de ressaisir votre mot de passe.</Text>

          <Pressable onPress={accept} disabled={checking} style={styles.accept} accessibilityRole="button">
            {checking ? (
              <ActivityIndicator color={colors.surface} />
            ) : (
              <>
                <Ionicons name={ICON} size={18} color={colors.surface} />
                <Text style={styles.acceptText}>Activer</Text>
              </>
            )}
          </Pressable>

          <Pressable onPress={acknowledgeJustAuthenticated} disabled={checking} hitSlop={8} accessibilityRole="button">
            <Text style={styles.later}>Plus tard</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 360, backgroundColor: colors.surface, borderRadius: 16, padding: 24, alignItems: 'center', gap: 8 },
  icon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: { fontSize: 17, fontWeight: '700', color: colors.text, textAlign: 'center' },
  subtitle: { fontSize: 13.5, lineHeight: 19, color: colors.textMuted, textAlign: 'center', marginBottom: 8 },
  accept: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  acceptText: { fontSize: 15, fontWeight: '700', color: colors.surface },
  later: { marginTop: 8, fontSize: 14, fontWeight: '600', color: colors.textMuted },
});
