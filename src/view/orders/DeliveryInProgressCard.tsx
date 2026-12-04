import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/auth/auth-provider';
import { resolveImage } from '@/data/products';
import { colors } from '@/theme/colors';
import { OrderStatus, type Order } from '@/types/order';

const TIME = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });
const DAY = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

/** Whether the courier has started the delivery of this order. */
export const isDeliveryInProgress = (order: Order) => !!order.assignDelivery?.isStarted && order.status !== OrderStatus.DELIVERED;

/** Courier, vehicle, delivery window and the PIN to give on hand-over, while the delivery is under way. */
export function DeliveryInProgressCard({ order }: { order: Order }) {
  const { user } = useAuth();
  // Re-render every minute so the window flips to the delay notice on time.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  if (!isDeliveryInProgress(order)) return null;

  const assignment = order.assignDelivery!;
  const driver = assignment.driver;
  const driverName = driver?.fullName || [driver?.firstName, driver?.lastName].filter(Boolean).join(' ');
  const driverPhone = driver?.phone || driver?.phoneNumber;
  const photo = resolveImage(driver?.photo);
  // The per-delivery PIN, else the account-level one for older assignments.
  const pin = assignment.deliveryPin || user?.deliveryPin;

  // Delivery window: 30 min before to 1 h 30 after the courier's estimated arrival.
  const eta = assignment.estimatedArrivalTime ? new Date(assignment.estimatedArrivalTime) : null;
  const validEta = eta && !Number.isNaN(eta.getTime()) ? eta : null;
  const start = validEta ? new Date(validEta.getTime() - 30 * 60_000) : null;
  const end = validEta ? new Date(validEta.getTime() + 90 * 60_000) : null;
  const late = !!end && now > end.getTime();
  const sameDay = !!start && new Date(now).toDateString() === start.toDateString();
  const windowText =
    !start || !end
      ? "Votre commande sera livrée aujourd'hui avant 18h. Veuillez rester joignable."
      : sameDay
        ? `Votre commande sera livrée aujourd'hui entre ${TIME.format(start)} et ${TIME.format(end)}. Veuillez rester joignable.`
        : `Votre commande sera livrée le ${DAY.format(start)} entre ${TIME.format(start)} et ${TIME.format(end)}. Veuillez rester joignable.`;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="bicycle" size={18} color={colors.primary} />
        <Text style={styles.headerText}>Livraison en cours</Text>
      </View>

      <View style={styles.driverRow}>
        {photo ? (
          <Image source={{ uri: photo }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.initial]}>
            <Text style={styles.initialText}>{driverName.trim().charAt(0).toUpperCase() || '?'}</Text>
          </View>
        )}
        <View style={styles.driverText}>
          <Text style={styles.label}>Livreur</Text>
          <Text style={styles.value}>{driverName || 'Livreur assigné'}</Text>
        </View>
        {driverPhone ? (
          <View style={styles.actions}>
            <Pressable onPress={() => Linking.openURL(`sms:${driverPhone}`)} style={styles.action} accessibilityRole="button" accessibilityLabel="Message">
              <Ionicons name="chatbubble-outline" size={18} color={colors.primary} />
            </Pressable>
            <Pressable onPress={() => Linking.openURL(`tel:${driverPhone}`)} style={styles.action} accessibilityRole="button" accessibilityLabel="Appeler">
              <Ionicons name="call-outline" size={18} color={colors.primary} />
            </Pressable>
          </View>
        ) : null}
      </View>

      {driver?.vehicle || driver?.licensePlate ? (
        <View>
          <Text style={styles.label}>Véhicule</Text>
          <Text style={styles.value}>{[driver.vehicle, driver.licensePlate].filter(Boolean).join(' · ')}</Text>
        </View>
      ) : null}

      <View style={[styles.notice, late && styles.noticeLate]}>
        <Ionicons name={late ? 'alert-circle-outline' : 'time-outline'} size={16} color={late ? colors.orange : colors.primary} />
        <Text style={[styles.noticeText, late && { color: colors.orange }]}>
          {late ? 'Désolés, votre livraison a du retard. Veuillez contacter votre livreur pour plus de détails.' : windowText}
        </Text>
      </View>

      {pin ? (
        <View style={styles.pin}>
          <Text style={styles.pinHint}>
            Communiquez ce code PIN à votre livreur pour confirmer la livraison. Ne le partagez jamais avant l’arrivée de votre colis.
          </Text>
          <View style={styles.digits}>
            {pin.split('').map((digit, index) => (
              <Text key={index} style={styles.digit}>
                {digit}
              </Text>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12, padding: 16, borderRadius: 12, backgroundColor: colors.primarySoft },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerText: { fontSize: 15, fontWeight: '800', color: colors.primary },
  driverRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  initial: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary },
  initialText: { fontSize: 18, fontWeight: '800', color: colors.surface },
  driverText: { flex: 1 },
  label: { fontSize: 12, color: colors.textMuted },
  value: { fontSize: 14, fontWeight: '700', color: colors.text },
  actions: { flexDirection: 'row', gap: 8 },
  action: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 10, borderRadius: 10, backgroundColor: colors.surface },
  noticeLate: { backgroundColor: colors.orangeSoft },
  noticeText: { flex: 1, fontSize: 13, lineHeight: 18, color: colors.text },
  pin: { gap: 8 },
  pinHint: { fontSize: 12, lineHeight: 17, color: colors.text },
  digits: { flexDirection: 'row', gap: 8 },
  digit: {
    width: 40,
    height: 48,
    lineHeight: 48,
    borderRadius: 10,
    overflow: 'hidden',
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '800',
    color: colors.primary,
    backgroundColor: colors.surface,
  },
});
