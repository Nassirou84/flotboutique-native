import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  approveBlockedTransaction,
  approveDevice,
  denyBlockedTransaction,
  getApprovalRequests,
  getCurrentDevice,
  revokeDevice,
  type BlockedTransaction,
  type DeviceSummary,
} from '@/api/devices/devices';
import { useAuth } from '@/auth/auth-provider';
import { getFingerprint } from '@/auth/device';
import { useCurrency } from '@/providers/currency-provider';
import { colors } from '@/theme/colors';
import { getErrorMessage } from '@/utils/errors';
import { formatLongDate } from '@/utils/format';
import { notifyError, notifySuccess } from '@/utils/notify';

const POLL_MS = 60_000;

const METHOD_LABELS: Record<string, string> = {
  card: 'Carte',
  mobile_money: 'Mobile money',
  saved_card: 'Carte enregistrée',
};

const DATE_TIME = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });
const formatDateTime = (iso?: string | null) => {
  const date = iso ? new Date(iso) : null;
  return date && !Number.isNaN(date.getTime()) ? DATE_TIME.format(date) : '';
};

/**
 * Mounted once for the whole app. While the user is signed in it:
 *  1. reports this device to the API (POST /devices/current), so its key is recorded;
 *  2. on a TRUSTED device, asks about each payment blocked on another device of the account: approve (that
 *     device becomes trusted and can pay) or refuse (that device is blocked);
 *  3. on a TRUSTED device, warns about devices in their waiting period so the owner can block one that is not
 *     theirs, or allow it right away.
 * Checks run on sign-in, when the app returns to the foreground, and every minute while it is active.
 */
export function DeviceApprovalWatcher() {
  const { user } = useAuth();
  const { format } = useCurrency();
  const [queue, setQueue] = useState<BlockedTransaction[]>([]);
  const [awaiting, setAwaiting] = useState<DeviceSummary[]>([]);
  const [busy, setBusy] = useState<'approve' | 'deny' | null>(null);
  const trustedRef = useRef(false);
  const reportedRef = useRef(false);
  const dismissedRef = useRef<Set<string>>(new Set());

  const signedIn = !!user;

  const check = useCallback(async () => {
    if (AppState.currentState !== 'active') return;
    try {
      // Until this device is trusted, ask again on each tick: it may have just been approved elsewhere.
      if (!reportedRef.current || !trustedRef.current) {
        const fingerprint = reportedRef.current ? null : await getFingerprint().catch(() => null);
        const status = await getCurrentDevice(fingerprint);
        reportedRef.current = true;
        trustedRef.current = status.trusted;
      }
      if (!trustedRef.current) return;

      const { requests, awaitingTrust, trusted } = await getApprovalRequests();
      trustedRef.current = trusted;
      setQueue(requests.filter((r) => !dismissedRef.current.has(r.uid)));
      setAwaiting(awaitingTrust.filter((d) => !dismissedRef.current.has(`device-${d.id}`)));
    } catch {
      // Network blip or signed out: try again on the next tick.
    }
  }, []);

  useEffect(() => {
    if (!signedIn) return;

    void check();
    const timer = setInterval(() => void check(), POLL_MS);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void check();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
      // Signed out (or another account): start over on the next sign-in.
      reportedRef.current = false;
      trustedRef.current = false;
      setQueue([]);
      setAwaiting([]);
    };
  }, [signedIn, check]);

  const current = queue[0];
  const awaitingDevice = current ? undefined : awaiting[0];

  const fail = (error: unknown) => notifyError(getErrorMessage(error, 'Une erreur inattendue est survenue.'));

  const decide = async (approve: boolean) => {
    if (!current) return;
    setBusy(approve ? 'approve' : 'deny');
    try {
      await (approve ? approveBlockedTransaction(current.uid) : denyBlockedTransaction(current.uid));
      notifySuccess(approve ? 'Appareil approuvé' : 'Appareil bloqué', approve ? 'Il peut maintenant finaliser le paiement.' : 'Ses paiements resteront refusés.');
      // Any other request from the same device was decided with it.
      setQueue((q) => q.filter((r) => r.uid !== current.uid && r.device?.id !== current.device?.id));
    } catch (error) {
      fail(error);
      setQueue((q) => q.filter((r) => r.uid !== current.uid));
    } finally {
      setBusy(null);
    }
  };

  const decideAwaiting = async (allow: boolean) => {
    if (!awaitingDevice) return;
    setBusy(allow ? 'approve' : 'deny');
    try {
      await (allow ? approveDevice(awaitingDevice.id) : revokeDevice(awaitingDevice.id));
      notifySuccess(allow ? 'Appareil approuvé' : 'Appareil bloqué');
    } catch (error) {
      fail(error);
    } finally {
      setAwaiting((list) => list.filter((d) => d.id !== awaitingDevice.id));
      setBusy(null);
    }
  };

  // Hidden until the app restarts; it stays pending on the server.
  const dismiss = () => {
    if (busy) return;
    if (current) {
      dismissedRef.current.add(current.uid);
      setQueue((q) => q.filter((r) => r.uid !== current.uid));
    } else if (awaitingDevice) {
      dismissedRef.current.add(`device-${awaitingDevice.id}`);
      setAwaiting((list) => list.filter((d) => d.id !== awaitingDevice.id));
    }
  };

  if (!signedIn || (!current && !awaitingDevice)) return null;

  const device = current ? current.device : awaitingDevice;
  const scheduledDate = formatLongDate(awaitingDevice?.trustScheduledAt ?? undefined);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={dismiss}>
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.iconWrap}>
              <Ionicons name={current ? 'shield-outline' : 'time-outline'} size={28} color={current ? colors.orange : colors.primary} />
            </View>
            <Text style={styles.title}>{current ? 'Est-ce bien vous ?' : 'Un nouvel appareil pourra bientôt payer'}</Text>
            <Text style={styles.description}>
              {current
                ? "Un paiement a été bloqué car il vient d'un appareil auquel votre compte ne fait pas encore confiance. Approuvez-le uniquement si c'est vous qui avez fait cet achat."
                : awaitingDevice?.trustScheduledReason === 'support_recovery'
                  ? `Notre support a vérifié votre identité pour cet appareil. Il pourra payer le ${scheduledDate}. Si vous n'avez pas contacté le support, bloquez-le maintenant.`
                  : `Cet appareil a été confirmé avec un code envoyé à votre adresse e-mail. Il pourra payer le ${scheduledDate}. S'il n'est pas à vous, bloquez-le maintenant et changez le mot de passe de votre e-mail.`}
            </Text>

            {current ? (
              <View style={styles.box}>
                <View style={styles.row}>
                  <Text style={styles.muted}>Montant</Text>
                  <Text style={styles.amount}>{format(current.amount)}</Text>
                </View>
                {current.items.map((item, index) => (
                  <Text key={`${item.productUid ?? index}`} style={styles.item} numberOfLines={2}>
                    {item.quantity} × {item.title ?? 'Produit'}
                  </Text>
                ))}
              </View>
            ) : null}

            <View style={styles.box}>
              <View style={styles.deviceRow}>
                <Ionicons name={device?.deviceType === 'mobile' ? 'phone-portrait-outline' : 'desktop-outline'} size={20} color={colors.textMuted} />
                <Text style={styles.deviceName} numberOfLines={2}>
                  {device?.name ?? 'Appareil inconnu'}
                </Text>
              </View>
              {current ? (
                <Text style={styles.muted}>
                  {[formatDateTime(current.createdAt), current.paymentMethod ? (METHOD_LABELS[current.paymentMethod] ?? current.paymentMethod) : null]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
              ) : null}
            </View>

            {queue.length > 1 ? <Text style={styles.muted}>{queue.length - 1} autre(s) demande(s) en attente</Text> : null}
          </ScrollView>

          <View style={styles.actions}>
            <Pressable
              onPress={() => (current ? decide(true) : decideAwaiting(true))}
              disabled={!!busy}
              style={[styles.button, styles.primary, !!busy && styles.disabled]}
              accessibilityRole="button">
              {busy === 'approve' ? (
                <ActivityIndicator color={colors.surface} />
              ) : (
                <Text style={[styles.buttonText, { color: colors.surface }]}>{current ? "Oui, c'est moi : approuver" : "C'est le mien, autoriser"}</Text>
              )}
            </Pressable>
            <Pressable
              onPress={() => (current ? decide(false) : decideAwaiting(false))}
              disabled={!!busy}
              style={[styles.button, styles.outline, !!busy && styles.disabled]}
              accessibilityRole="button">
              {busy === 'deny' ? (
                <ActivityIndicator color={colors.danger} />
              ) : (
                <Text style={[styles.buttonText, { color: colors.danger }]}>Non, bloquer cet appareil</Text>
              )}
            </Pressable>
            <Pressable onPress={dismiss} disabled={!!busy} style={styles.button} accessibilityRole="button">
              <Text style={[styles.buttonText, { color: colors.textMuted }]}>Plus tard</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(15, 23, 42, 0.5)' },
  dialog: { maxHeight: '90%', borderRadius: 20, backgroundColor: colors.surface, overflow: 'hidden' },
  content: { gap: 12, padding: 20 },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  title: { fontSize: 18, fontWeight: '700', color: colors.text, textAlign: 'center' },
  description: { fontSize: 14, lineHeight: 20, color: colors.textMuted, textAlign: 'center' },
  box: { gap: 6, padding: 12, borderRadius: 12, backgroundColor: colors.background },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  amount: { fontSize: 16, fontWeight: '700', color: colors.text },
  item: { fontSize: 13, color: colors.text },
  deviceRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  deviceName: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.text },
  muted: { fontSize: 12, color: colors.textMuted },
  actions: { gap: 8, padding: 20, paddingTop: 4 },
  button: { minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  primary: { backgroundColor: colors.primary },
  outline: { borderWidth: 1, borderColor: colors.danger },
  buttonText: { fontSize: 15, fontWeight: '700' },
  disabled: { opacity: 0.5 },
});
