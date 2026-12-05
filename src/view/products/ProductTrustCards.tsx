import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { FLOT_CARE } from '@/components/product-info';
import { WEB_URL } from '@/config';
import type { Condition } from '@/data/products';
import { colors } from '@/theme/colors';
import { formatDeliveryWindow } from '@/utils/format';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TRUST: { icon: IconName; bg: string; title: string; text: ReactNode }[] = [
  {
    icon: 'rocket-outline',
    bg: '#1D4ED8',
    title: 'Livraison estimée',
    text: '',
  },
];

const RETURN: (typeof TRUST)[number] = {
  icon: 'refresh-outline',
  bg: colors.green,
  title: 'Retour accepté',
  text: 'Cet article peut être retourné sous 10 jours s’il ne vous convient pas.',
};

const learnMore = () => Linking.openURL(`${WEB_URL}/warranty`).catch(() => {});

type Props = { acceptReturn?: boolean; condition?: Condition; extendedWarranty?: boolean | null };

export function ProductTrustCards({ acceptReturn, condition, extendedWarranty }: Props) {
  // Computed per render so the window always starts from today.
  const { start, end } = formatDeliveryWindow(14, 18);
  const delivery = {
    ...TRUST[0],
    text: (
      <>
        Livraison estimée entre le <Text style={styles.date}>{start}</Text> et le <Text style={styles.date}>{end}</Text>.
      </>
    ),
  };
  const warranty: (typeof TRUST)[number] = {
    icon: 'shield-checkmark-outline',
    bg: colors.green,
    title: 'Garantie Flot Care',
    text: (
      <>
        {(condition && FLOT_CARE[condition]) ?? 'Votre achat est protégé par Flot Care.'}{' '}
        <Text onPress={learnMore} style={styles.link} accessibilityRole="link">
          En savoir plus
        </Text>
      </>
    ),
  };
  // The Flot Care card is shown only for products the admin covered with the extended warranty.
  const items = [delivery, ...(acceptReturn ? [RETURN] : []), ...(extendedWarranty === true ? [warranty] : [])];

  return (
    <View style={styles.wrap}>
      {items.map((t) => (
        <View key={t.title} style={styles.card}>
          <View style={[styles.icon, { backgroundColor: t.bg }]}>
            <Ionicons name={t.icon} size={18} color="#fff" />
          </View>
          <View style={styles.textCol}>
            <Text style={styles.title}>{t.title}</Text>
            <Text style={styles.text}>{t.text}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
  },
  icon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  textCol: { flex: 1 },
  title: { fontSize: 14.5, fontWeight: '600', color: colors.text },
  text: { fontSize: 12.5, color: colors.textMuted, marginTop: 2, lineHeight: 17 },
  date: { fontWeight: '700', color: colors.text },
  link: { fontWeight: '700', color: colors.primary, textDecorationLine: 'underline' },
});
