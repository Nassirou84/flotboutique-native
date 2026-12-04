import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGetCategories } from '@/api/categories/categories';
import { SkeletonBlock } from '@/components/Skeleton';
import { colors } from '@/theme/colors';
import { countMap } from '@/view/home/discover/facets';
import { openCatalogue } from '@/view/home/discover/open-catalogue';
import { useOverviewFacets } from '@/view/home/discover/use-discover';

import { CategoryRow } from './CategoryRow';

const DURATION = 220;
const SWIPE_CLOSE = 70;

type Props = { onClose: () => void };

/** Left slide-in panel listing every category (and its subcategories); mount it to open, `onClose` to unmount. */
export function CategoriesDrawer({ onClose }: Props) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const panelWidth = Math.min(360, Math.round(width * 0.86));
  const [progress] = useState(() => new Animated.Value(0)); // 0 closed, 1 open

  const { data: categories, isLoading } = useGetCategories();
  const overview = useOverviewFacets();
  const facets = overview.data?.facets;
  const categoryCounts = countMap(facets ?? [], 'category');
  const subCounts = countMap(facets ?? [], 'subcategory');
  const counted = categoryCounts.size > 0;

  useEffect(() => {
    Animated.timing(progress, { toValue: 1, duration: DURATION, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [progress]);

  // Slides out first, then unmounts; `then` runs once it is gone (so the navigation happens under no modal).
  const dismiss = useCallback(
    (then?: () => void) => {
      Animated.timing(progress, { toValue: 0, duration: DURATION, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(() => {
        onClose();
        then?.();
      });
    },
    [onClose, progress],
  );

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => g.dx < -10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderMove: (_, g) => progress.setValue(Math.max(0, 1 + g.dx / panelWidth)),
        onPanResponderRelease: (_, g) => {
          if (g.dx < -SWIPE_CLOSE || g.vx < -0.5) dismiss();
          else Animated.timing(progress, { toValue: 1, duration: 120, useNativeDriver: true }).start();
        },
        onPanResponderTerminate: () => Animated.timing(progress, { toValue: 1, duration: 120, useNativeDriver: true }).start(),
      }),
    [dismiss, panelWidth, progress],
  );

  const shown = (categories ?? []).filter((c) => !counted || (categoryCounts.get(c.title) ?? 0) > 0);

  return (
    <Modal visible transparent animationType="none" onRequestClose={() => dismiss()} statusBarTranslucent>
      <View style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: progress }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => dismiss()} accessibilityLabel="Fermer" accessibilityRole="button" />
        </Animated.View>
        <Animated.View
          {...pan.panHandlers}
          style={[
            styles.panel,
            {
              width: panelWidth,
              paddingTop: insets.top,
              transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-panelWidth, 0] }) }],
            },
          ]}>
          <View style={styles.header}>
            <Text style={styles.heading}>Catégories</Text>
            <Pressable onPress={() => dismiss()} hitSlop={8} accessibilityRole="button" accessibilityLabel="Fermer">
              <Ionicons name="close" size={24} color={colors.text} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 16 }]} showsVerticalScrollIndicator={false}>
            <Pressable
              onPress={() => dismiss(() => openCatalogue())}
              style={({ pressed }) => [styles.all, pressed && styles.allPressed]}
              accessibilityRole="button">
              <Ionicons name="apps-outline" size={18} color={colors.primary} />
              <Text style={styles.allText}>Tous les produits</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </Pressable>

            {isLoading || (overview.isLoading && !counted) ? (
              <View style={styles.skeletons}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <SkeletonBlock key={i} height={48} radius={12} />
                ))}
              </View>
            ) : (
              shown.map((category) => (
                <CategoryRow
                  key={category.id}
                  title={category.title}
                  count={counted ? categoryCounts.get(category.title) : undefined}
                  subcategories={(category.subcategories ?? [])
                    .filter((s) => !counted || (subCounts.get(s.title) ?? 0) > 0)
                    .map((s) => ({ title: s.title, count: counted ? subCounts.get(s.title) : undefined }))}
                  onPressCategory={() => dismiss(() => openCatalogue({ terms: { category: [category.title] } }))}
                  onPressSubcategory={(sub) =>
                    dismiss(() => openCatalogue({ terms: { category: [category.title], subcategory: [sub] } }))
                  }
                />
              ))
            )}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row' },
  backdrop: { backgroundColor: 'rgba(15, 23, 42, 0.45)' },
  panel: {
    height: '100%',
    backgroundColor: colors.surface,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  heading: { fontSize: 20, fontWeight: '800', color: colors.text },
  list: { paddingTop: 8 },
  all: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16 },
  allPressed: { backgroundColor: colors.primarySoft },
  allText: { flex: 1, fontSize: 14.5, fontWeight: '700', color: colors.primary },
  skeletons: { gap: 8, paddingHorizontal: 16 },
});
