import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BottomSheet, SheetHandle } from '@/components/BottomSheet';
import { colors } from '@/theme/colors';
import type { SizeType } from '@/types/product';
import { isSameSize } from '@/utils/size';
import { SIZE_CHART_NOTE, SIZE_CHART_TABS, SIZE_CHARTS } from '@/utils/size-chart';

type Props = {
  visible: boolean;
  onClose: () => void;
  /** The product's own kind of size: its tab opens first (clothing when unknown). */
  sizeType?: SizeType | null;
  /** The size picked on the page, highlighted in the chart. */
  selected?: string;
};

const COLUMN_WIDTH = 112;

/** Size charts for every kind of size (clothing, pants, shoes, baby, kids), the product's own tab opening first. */
export function SizeChartSheet({ visible, onClose, sizeType, selected }: Props) {
  const [tab, setTab] = useState<SizeType>(sizeType ?? 'clothing');
  // Back on the product's own chart each time it opens (adjusting state during render, not an effect, per
  // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes).
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setTab(sizeType ?? 'clothing');
  }

  const chart = SIZE_CHARTS[tab];
  const tip = SIZE_CHART_TABS.find((t) => t.type === tab)?.tip;

  return (
    <BottomSheet visible={visible} onClose={onClose} style={styles.sheet}>
      <SheetHandle />
      <Text style={styles.title}>Guide des tailles</Text>
      <Text style={styles.description}>Trouvez votre taille à partir de vos mensurations.</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
        {SIZE_CHART_TABS.map(({ type, label }) => {
          const active = tab === type;
          return (
            <Pressable
              key={type}
              onPress={() => setTab(type)}
              style={[styles.tab, active && styles.tabActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}>
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.table}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View>
            <View style={styles.row}>
              {chart.columns.map((column) => (
                <Text key={column} style={[styles.cell, styles.headCell, { width: COLUMN_WIDTH }]} numberOfLines={1}>
                  {column}
                </Text>
              ))}
            </View>
            <ScrollView style={styles.body} nestedScrollEnabled showsVerticalScrollIndicator={false}>
              {chart.rows.map((row) => {
                const isSelected = tab === sizeType && !!selected && isSameSize(row[0], selected);
                return (
                  <View key={row[0]} style={[styles.row, styles.bodyRow, isSelected && styles.rowSelected]}>
                    {row.map((cell, i) => (
                      <Text
                        key={i}
                        style={[styles.cell, { width: COLUMN_WIDTH }, i === 0 && styles.firstCell, isSelected && styles.cellSelected]}
                        numberOfLines={1}>
                        {cell}
                      </Text>
                    ))}
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </ScrollView>
      </View>

      {tip ? <Text style={styles.tip}>{tip}</Text> : null}
      <Text style={styles.note}>{SIZE_CHART_NOTE}</Text>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: { maxHeight: '85%', gap: 12 },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  description: { fontSize: 13, color: colors.textMuted },
  tabs: { gap: 6, paddingVertical: 2 },
  tab: { paddingHorizontal: 12, height: 30, borderRadius: 999, backgroundColor: colors.chipBg, alignItems: 'center', justifyContent: 'center' },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 12, fontWeight: '600', color: colors.text },
  tabTextActive: { color: colors.surface },
  table: { borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, overflow: 'hidden' },
  body: { maxHeight: 260 },
  row: { flexDirection: 'row' },
  bodyRow: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  rowSelected: { backgroundColor: colors.primarySoft },
  cell: { paddingHorizontal: 10, paddingVertical: 9, fontSize: 12.5, color: colors.text },
  headCell: { fontWeight: '700', color: colors.textMuted, backgroundColor: colors.chipBg },
  firstCell: { fontWeight: '700' },
  cellSelected: { color: colors.primary },
  tip: { fontSize: 12, lineHeight: 17, color: colors.textMuted },
  note: { fontSize: 11, color: colors.textMuted },
});
