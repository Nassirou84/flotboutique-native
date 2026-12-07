import { StyleSheet, Text, View } from 'react-native';

import { SkeletonBlock, SkeletonPulse } from '@/components/Skeleton';
import { colors } from '@/theme/colors';
import { OrderStatus } from '@/types/order';
import { formatLongDate } from '@/utils/format';

import { completedSteps, DELIVERY_STEPS, STATUS_LABELS } from '../constants';

type Props = {
  /** Already known from the order tapped in the list (or a notification): shown immediately while the order itself loads. */
  createdAt?: string;
  status?: OrderStatus;
};

/**
 * Shown while the order is loading. The date and status are real as soon as the caller already knows them (the
 * order number itself is handled by OrderDetailHeader); everything else (items, delivery, payment, totals) is a
 * skeleton block.
 */
export function OrderDetailSkeleton({ createdAt, status }: Props) {
  const cancelled = status === OrderStatus.CANCELLED;
  const done = status ? completedSteps(status) : 0;

  return (
    <View style={styles.content}>
      <View style={styles.statusCard}>
        <View style={styles.head}>
          {createdAt ? (
            <Text style={styles.muted}>Passée le {formatLongDate(createdAt)}</Text>
          ) : (
            <SkeletonPulse>
              <SkeletonBlock width={140} height={13} />
            </SkeletonPulse>
          )}
          {status ? (
            <View style={[styles.pill, cancelled && styles.pillCancelled]}>
              <View style={[styles.dot, cancelled && { backgroundColor: colors.danger }]} />
              <Text style={[styles.pillText, cancelled && { color: colors.danger }]}>{STATUS_LABELS[status] ?? status}</Text>
            </View>
          ) : (
            <SkeletonPulse>
              <SkeletonBlock width={100} height={22} radius={999} />
            </SkeletonPulse>
          )}
        </View>

        {status && !cancelled ? (
          <View style={styles.progress}>
            <View style={styles.labels}>
              {DELIVERY_STEPS.map((step, index) => (
                <Text key={step} style={[styles.label, index === done - 1 && styles.labelCurrent]} numberOfLines={1}>
                  {step}
                </Text>
              ))}
            </View>
            <View style={styles.bars}>
              {DELIVERY_STEPS.map((step, index) => (
                <View key={step} style={[styles.bar, index < done && styles.barDone]} />
              ))}
            </View>
          </View>
        ) : null}
      </View>

      <SkeletonPulse>
        <View style={styles.card}>
          <SkeletonBlock width="30%" height={15} />
          <View style={styles.product}>
            <SkeletonBlock width={56} height={56} radius={8} />
            <View style={styles.productText}>
              <SkeletonBlock width="80%" height={14} />
              <SkeletonBlock width="50%" height={12} />
            </View>
          </View>
        </View>
      </SkeletonPulse>

      <SkeletonPulse>
        <View style={styles.card}>
          <SkeletonBlock width="40%" height={15} />
          <SkeletonBlock width="100%" height={12} style={styles.line} />
          <SkeletonBlock width="70%" height={12} style={styles.line} />
        </View>
      </SkeletonPulse>

      <SkeletonPulse>
        <View style={styles.card}>
          <SkeletonBlock width="35%" height={15} />
          <SkeletonBlock width="100%" height={12} style={styles.line} />
          <SkeletonBlock width="60%" height={12} style={styles.line} />
        </View>
      </SkeletonPulse>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12, paddingBottom: 32 },
  statusCard: {
    marginHorizontal: 16,
    padding: 16,
    gap: 16,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  muted: { fontSize: 14, color: colors.textMuted },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  pillCancelled: { backgroundColor: '#FEE2E2' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: '#1D4ED8' },
  progress: { gap: 10 },
  labels: { flexDirection: 'row', gap: 4 },
  label: { flex: 1, fontSize: 10, fontWeight: '600', textAlign: 'center', color: colors.textMuted },
  labelCurrent: { color: colors.primary },
  bars: { flexDirection: 'row', gap: 4 },
  bar: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.chipBg },
  barDone: { backgroundColor: colors.primary },
  card: {
    marginHorizontal: 16,
    padding: 16,
    gap: 10,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  product: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 2 },
  productText: { flex: 1, gap: 6 },
  line: { marginTop: 4 },
});
