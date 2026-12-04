import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { confirmDeviceVerificationCode, sendDeviceVerificationCode, type DeviceBlockedError } from '@/api/devices/devices';
import { colors } from '@/theme/colors';
import { getErrorMessage } from '@/utils/errors';
import { formatLongDate } from '@/utils/format';
import { notifyError, notifySuccess } from '@/utils/notify';

type Props = { error: DeviceBlockedError | null; onClose: () => void; onRetry: () => void };

/**
 * Shown when initialize-payment refuses this device. Depending on the reason:
 *  - another trusted device must approve the payment (it was sent to them), then the customer retries;
 *  - the account has no trusted device yet: confirm this one with a code sent by email (starts a waiting period);
 *  - the device is in its waiting period, or blocked.
 */
export function DeviceBlockedSheet({ error, onClose, onRetry }: Props) {
  // Remount for each refusal so the code form starts empty.
  if (!error) return null;
  return <DeviceBlockedContent key={`${error.message}-${error.blockedTransactionUid ?? ''}`} error={error} onClose={onClose} onRetry={onRetry} />;
}

function DeviceBlockedContent({ error, onClose, onRetry }: Props & { error: DeviceBlockedError }) {
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  // Set once the emailed code was confirmed: the waiting period started.
  const [scheduledAt, setScheduledAt] = useState<string | null>(null);

  const trustPendingAt = scheduledAt ?? (error.message === 'device_trust_pending' ? (error.trustScheduledAt ?? null) : null);
  const viaEmail = !trustPendingAt && (error.message === 'device_bootstrap_required' || error.canVerifyByEmail === true);
  const waitingForApproval = !trustPendingAt && error.message === 'device_not_trusted' && !viaEmail;

  const sendCode = async () => {
    setBusy(true);
    try {
      await sendDeviceVerificationCode();
      setCodeSent(true);
      notifySuccess('Code envoyé', 'Un code a été envoyé à votre adresse e-mail.');
    } catch (e) {
      notifyError(getErrorMessage(e, 'Une erreur inattendue est survenue.'));
    } finally {
      setBusy(false);
    }
  };

  const confirmCode = async () => {
    if (!code.trim()) return;
    setBusy(true);
    try {
      // The code does not unlock payments at once: it starts the waiting period.
      const res = await confirmDeviceVerificationCode(code.trim());
      setScheduledAt(res.trustScheduledAt ?? new Date().toISOString());
      notifySuccess('Code confirmé', "Cet appareil pourra payer après la période d'attente.");
    } catch (e) {
      notifyError(getErrorMessage(e, 'Une erreur inattendue est survenue.'));
    } finally {
      setBusy(false);
    }
  };

  let title = 'Paiement bloqué sur cet appareil';
  let description = getErrorMessage(error.message, "Impossible de vérifier cet appareil. Réessayez.");
  if (waitingForApproval) {
    description =
      "Pour votre sécurité, les paiements ne sont autorisés que depuis vos appareils de confiance. Nous leur avons envoyé ce paiement : ouvrez le site ou l'application sur l'un d'eux et approuvez-le, puis réessayez ici.";
  }
  if (viaEmail) {
    title = 'Confirmer cet appareil';
    description =
      "Votre compte n'a pas encore d'appareil de confiance. Nous allons envoyer un code à votre adresse e-mail pour confirmer cet appareil. Pour votre sécurité, il pourra payer après une période d'attente, et vous serez prévenu.";
  }
  if (trustPendingAt) {
    title = 'Cet appareil pourra bientôt payer';
    description = `Pour votre sécurité, cet appareil pourra payer le ${formatLongDate(trustPendingAt)}. Vos autres appareils et votre e-mail ont été prévenus. Pour payer plus tôt, approuvez-le depuis l'un de vos appareils de confiance.`;
  }

  return (
    <Modal visible transparent animationType="slide" onRequestClose={() => {
      if (!busy) onClose();
    }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.iconWrap}>
            <Ionicons name={viaEmail ? 'mail-outline' : 'shield-outline'} size={26} color={viaEmail ? colors.primary : colors.orange} />
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>

          {viaEmail && codeSent ? (
            <TextInput
              value={code}
              onChangeText={setCode}
              placeholder="Code de vérification"
              placeholderTextColor={colors.strike}
              keyboardType="number-pad"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              style={styles.input}
              onSubmitEditing={confirmCode}
            />
          ) : null}

          {waitingForApproval ? (
            <Pressable
              onPress={() => {
                onClose();
                onRetry();
              }}
              style={[styles.button, styles.primary]}
              accessibilityRole="button">
              <Text style={[styles.buttonText, { color: colors.surface }]}>J’ai approuvé, payer à nouveau</Text>
            </Pressable>
          ) : null}
          {viaEmail && !codeSent ? (
            <Pressable onPress={sendCode} disabled={busy} style={[styles.button, styles.primary, busy && styles.disabled]} accessibilityRole="button">
              {busy ? <ActivityIndicator color={colors.surface} /> : <Text style={[styles.buttonText, { color: colors.surface }]}>M’envoyer un code</Text>}
            </Pressable>
          ) : null}
          {viaEmail && codeSent ? (
            <Pressable
              onPress={confirmCode}
              disabled={busy || !code.trim()}
              style={[styles.button, styles.primary, (busy || !code.trim()) && styles.disabled]}
              accessibilityRole="button">
              {busy ? <ActivityIndicator color={colors.surface} /> : <Text style={[styles.buttonText, { color: colors.surface }]}>Confirmer</Text>}
            </Pressable>
          ) : null}

          <Pressable onPress={onClose} disabled={busy} style={styles.button} accessibilityRole="button">
            <Text style={[styles.buttonText, { color: colors.textMuted }]}>Fermer</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15, 23, 42, 0.45)' },
  sheet: { gap: 12, padding: 20, paddingBottom: 36, borderTopLeftRadius: 20, borderTopRightRadius: 20, backgroundColor: colors.surface },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  title: { fontSize: 18, fontWeight: '700', color: colors.text, textAlign: 'center' },
  description: { fontSize: 14, lineHeight: 20, color: colors.textMuted, textAlign: 'center' },
  input: {
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 18,
    letterSpacing: 4,
    textAlign: 'center',
    color: colors.text,
    backgroundColor: colors.background,
  },
  button: { minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  primary: { backgroundColor: colors.primary },
  buttonText: { fontSize: 15, fontWeight: '700' },
  disabled: { opacity: 0.5 },
});
