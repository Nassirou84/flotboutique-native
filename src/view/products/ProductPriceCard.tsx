import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { DealCountdown } from '@/components/DealCountdown';
import { colors } from '@/theme/colors';
import { useCurrency } from '@/providers/currency-provider';
import type { ProductDeal } from '@/types/product';

type Props = { price?: number; oldPrice?: number; available?: boolean; deal?: ProductDeal | null; extendedWarranty?: boolean | null };

export function ProductPriceCard({ price, oldPrice, available = true, deal, extendedWarranty }: Props) {
  const { format } = useCurrency();
  // The percentage is only shown while a deal is live; a plain price drop shows the old price and the saving only.
  const discount = deal && oldPrice && price ? Math.round((1 - price / oldPrice) * 100) : undefined;
  // What the struck-through price saves, per unit (the deal or the price drop).
  const saved = oldPrice && price && oldPrice > price ? oldPrice - price : 0;

  return (
    <View style={styles.card}>
      {deal ? (
        <View style={[styles.deal, { backgroundColor: deal.campaign.color || colors.danger }]}>
          <Ionicons name="flash" size={14} color={colors.surface} />
          <Text style={styles.dealText} numberOfLines={1}>
            {deal.campaign.title ?? 'Offre limitée'} · -{deal.percent}%
          </Text>
          <DealCountdown endsAt={deal.endsAt} style={styles.dealTime} />
        </View>
      ) : null}
      {deal?.remaining != null ? <Text style={styles.remaining}>Plus que {deal.remaining} à ce prix</Text> : null}
      <Text style={styles.price}>{price != null ? `${format(price)}` : 'Prix sur demande'}</Text>
      {saved > 0 ? (
        <View style={styles.saved}>
          <Ionicons name="pricetag" size={12} color={colors.green} />
          <Text style={styles.savedText}>Vous économisez {format(saved)}</Text>
        </View>
      ) : null}
      {oldPrice ? (
        <View style={styles.oldRow}>
          <Text style={styles.oldPrice}>{format(oldPrice)}</Text>
          {discount ? (
            <View style={styles.discount}>
              <Text style={styles.discountText}>-{discount}%</Text>
            </View>
          ) : null}
        </View>
      ) : null}
      <View style={styles.foot}>
        <Text style={styles.note}>Prix net TTC complet</Text>
        {extendedWarranty ? (
          <View style={styles.warranty}>
            <Ionicons name="shield-checkmark" size={12} color={colors.green} />
            <Text style={styles.warrantyText}>Garantie étendue</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.primarySoft, borderRadius: 12, marginHorizontal: 16, padding: 16, gap: 6 },
  price: { fontSize: 24, fontWeight: '800', color: '#1D4ED8' },
  saved: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: colors.greenSoft,
  },
  savedText: { fontSize: 12.5, fontWeight: '700', color: colors.green },
  oldRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  oldPrice: { fontSize: 14, color: colors.strike, textDecorationLine: 'line-through' },
  deal: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  dealText: { flexShrink: 1, fontSize: 12, fontWeight: '800', color: colors.surface },
  dealTime: { fontSize: 11, fontWeight: '600', color: colors.surface },
  remaining: { fontSize: 12, fontWeight: '700', color: colors.danger },
  warranty: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  warrantyText: { fontSize: 12, fontWeight: '700', color: colors.green },
  discount: { backgroundColor: colors.dangerSoft, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  discountText: { color: colors.danger, fontWeight: '700', fontSize: 12 },
  foot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginTop: 4 },
  note: { flex: 1, fontSize: 12.5, color: colors.text },
  stock: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stockText: { fontSize: 12.5, fontWeight: '600', color: colors.primary },
});
