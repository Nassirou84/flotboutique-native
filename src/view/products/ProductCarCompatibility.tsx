import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import type { Automobile, CarCompatibility } from '@/types/product';

const vehicleName = (car: Automobile) => [car.brand, car.model].filter(Boolean).join(' ');
const vehicleDetails = (car: Automobile) => [car.trim, car.engyneType, car.transmissionType, car.bodyStyle].filter(Boolean).join(' · ');

/** Vehicles an auto part fits, sorted by brand, model, then newest year. */
export function ProductCarCompatibility({ compatibilities }: { compatibilities?: CarCompatibility[] }) {
  const cars = (compatibilities ?? [])
    .map((c) => c.automobile)
    .filter((car): car is Automobile => !!car && (!!vehicleName(car) || !!car.year))
    .sort(
      (a, b) =>
        (a.brand ?? '').localeCompare(b.brand ?? '') || (a.model ?? '').localeCompare(b.model ?? '') || (b.year ?? 0) - (a.year ?? 0),
    );
  if (cars.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Ionicons name="car-outline" size={16} color={colors.primary} />
        <Text style={styles.title}>Véhicules compatibles</Text>
        <Text style={styles.count}>({cars.length})</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
        {cars.map((car, index) => (
          <View key={car.id ?? index} style={styles.card}>
            <View style={styles.cardTop}>
              <Ionicons name="checkmark-circle" size={14} color={colors.green} />
              {car.year ? <Text style={styles.year}>{car.year}</Text> : null}
            </View>
            <Text style={styles.name} numberOfLines={2}>
              {vehicleName(car) || 'Véhicule'}
            </Text>
            {vehicleDetails(car) ? (
              <Text style={styles.details} numberOfLines={2}>
                {vehicleDetails(car)}
              </Text>
            ) : null}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16 },
  title: { fontSize: 14, fontWeight: '700', color: colors.text },
  count: { fontSize: 13, color: colors.textMuted },
  list: { gap: 10, paddingHorizontal: 16 },
  card: {
    width: 170,
    gap: 4,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  year: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  name: { fontSize: 14, fontWeight: '700', color: colors.text },
  details: { fontSize: 12, color: colors.textMuted },
});
