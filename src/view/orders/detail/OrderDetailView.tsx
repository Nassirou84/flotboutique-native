import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useGetOrder, useGetOrderReceipt } from '@/api/order/orders';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';
import { colors } from '@/theme/colors';
import { OrderStatus } from '@/types/order';

import { DeliveryInProgressCard } from '../DeliveryInProgressCard';

import { OrderDeliveryCard } from './OrderDeliveryCard';
import { OrderDetailHeader } from './OrderDetailHeader';
import { OrderDetailSkeleton } from './OrderDetailSkeleton';
import { OrderItemsCard } from './OrderItemsCard';
import { OrderPaymentCard } from './OrderPaymentCard';
import { OrderStatusCard } from './OrderStatusCard';
import { OrderTotalsCard } from './OrderTotalsCard';

export function OrderDetailView() {
  // `uid`/`createdAt`/`status` are already known from the order tapped in the list (or a notification): shown
  // immediately while the order itself fetches.
  const { id, uid, createdAt, status } = useLocalSearchParams<{ id: string; uid?: string; createdAt?: string; status?: OrderStatus }>();
  const { data: order, isLoading, isError, refetch: refetchOrder } = useGetOrder(id);
  const { data: receipt, refetch: refetchReceipt } = useGetOrderReceipt(order?.uid);
  const { refreshing, refresh } = usePullToRefresh(() => Promise.all([refetchOrder(), refetchReceipt()]));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <OrderDetailHeader uid={order?.uid ?? uid} />

      {order ? (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />
          }>
          <OrderStatusCard order={order} />
          <View style={styles.pad}>
            <DeliveryInProgressCard order={order} />
          </View>
          {order.status === OrderStatus.DELIVERED ? (
            <View style={[styles.pad, styles.actions]}>
              <Pressable
                onPress={() => router.push({ pathname: '/avis/[id]', params: { id: String(order.id) } })}
                style={[styles.action, styles.actionPrimary]}
                accessibilityRole="button">
                <Ionicons name="star-outline" size={18} color={colors.surface} />
                <Text style={styles.actionPrimaryText}>Donner mon avis</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push({ pathname: '/retour/[id]', params: { id: String(order.id) } })}
                style={styles.action}
                accessibilityRole="button">
                <Ionicons name="return-down-back-outline" size={18} color={colors.primary} />
                <Text style={styles.actionText}>Retourner un article</Text>
              </Pressable>
            </View>
          ) : null}
          <OrderItemsCard order={order} receiptItems={receipt?.order.items} />
          <OrderDeliveryCard order={order} receipt={receipt?.order} />
          {receipt ? <OrderPaymentCard payment={receipt.order.payment} /> : null}
          <OrderTotalsCard total={order.orderPrice} receipt={receipt?.order} />
        </ScrollView>
      ) : isLoading ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          <OrderDetailSkeleton createdAt={createdAt} status={status} />
        </ScrollView>
      ) : (
        <View style={styles.error}>
          <Text style={styles.errorText}>{isError ? 'Impossible de charger cette commande.' : 'Commande introuvable.'}</Text>
          <Pressable onPress={() => refetchOrder()} style={styles.retry} accessibilityRole="button">
            <Text style={styles.retryText}>Réessayer</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { gap: 12, paddingBottom: 32 },
  pad: { paddingHorizontal: 16 },
  actions: { flexDirection: 'row', gap: 10 },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 46,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  actionPrimary: { backgroundColor: colors.primary },
  actionText: { fontSize: 14, fontWeight: '700', color: colors.primary },
  actionPrimaryText: { fontSize: 14, fontWeight: '700', color: colors.surface },
  error: { alignItems: 'center', gap: 12, padding: 32 },
  errorText: { color: colors.textMuted, textAlign: 'center' },
  retry: { height: 44, paddingHorizontal: 20, borderRadius: 8, backgroundColor: colors.primary, justifyContent: 'center' },
  retryText: { color: '#fff', fontWeight: '700' },
});
