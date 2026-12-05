import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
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
import type { Category } from '@/types/category';
import { colors } from '@/theme/colors';
import { countMap } from '@/view/home/discover/facets';
import { openCatalogue } from '@/view/home/discover/open-catalogue';
import { useOverviewFacets } from '@/view/home/discover/use-discover';

import { CategoryRow } from './CategoryRow';
import { CategorySubPane } from './CategorySubPane';

const DURATION = 220;
const SWIPE_CLOSE = 70;

type Props = { onClose: () => void };

/** Left slide-in panel listing every category (and its subcategories); mount it to open, `onClose` to unmount. */
export function CategoriesDrawer({ onClose }: Props) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const panelWidth = Math.min(360, Math.round(width * 0.86));
  const [progress] = useState(() => new Animated.Value(0)); // 0 closed, 1 open
  // 0: the list of categories, 1: the subcategories of `picked` (the list slid to the left).
  const [level] = useState(() => new Animated.Value(0));
  const [picked, setPicked] = useState<Category | null>(null);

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

  const openSub = (category: Category) => {
    setPicked(category);
    Animated.timing(level, { toValue: 1, duration: DURATION, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  };

  const back = () => {
    Animated.timing(level, { toValue: 0, duration: DURATION, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(
      ({ finished }) => {
        if (finished) setPicked(null);
      },
    );
  };

  const subsOf = (category: Category) =>
    (category.subcategories ?? [])
      .filter((s) => !counted || (subCounts.get(s.title) ?? 0) > 0)
      .map((s) => ({ title: s.title, count: counted ? subCounts.get(s.title) : undefined }));

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => picked === null && g.dx < -10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderMove: (_, g) => progress.setValue(Math.max(0, 1 + g.dx / panelWidth)),
        onPanResponderRelease: (_, g) => {
          if (g.dx < -SWIPE_CLOSE || g.vx < -0.5) dismiss();
          else Animated.timing(progress, { toValue: 1, duration: 120, useNativeDriver: true }).start();
        },
        onPanResponderTerminate: () => Animated.timing(progress, { toValue: 1, duration: 120, useNativeDriver: true }).start(),
      }),
    [dismiss, panelWidth, progress, picked],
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
          <Animated.View
            style={[
              styles.slider,
              { width: panelWidth * 2, transform: [{ translateX: level.interpolate({ inputRange: [0, 1], outputRange: [0, -panelWidth] }) }] },
            ]}>
            <View style={{ width: panelWidth }}>
              <View style={styles.header}>
                <Text style={styles.heading}>Parcourir</Text>
                <Pressable onPress={() => dismiss()} hitSlop={8} accessibilityRole="button" accessibilityLabel="Fermer">
                  <Ionicons name="close" size={24} color={colors.text} />
                </Pressable>
              </View>

              <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 16 }]} showsVerticalScrollIndicator={false}>
                <Pressable
                  onPress={() => dismiss(() => openCatalogue())}
                  style={({ pressed }) => [styles.all, pressed && styles.allPressed]}
                  accessibilityRole="button">
                  <View style={styles.allIcon}>
                    <Ionicons name="apps-outline" size={18} color={colors.primary} />
                  </View>
                  <Text style={styles.allText}>Tous les produits</Text>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </Pressable>

                <Pressable
                  onPress={() => dismiss(() => router.push('/collections'))}
                  style={({ pressed }) => [styles.all, pressed && styles.allPressed]}
                  accessibilityRole="button">
                  <View style={styles.allIcon}>
                    <Ionicons name="albums-outline" size={18} color={colors.primary} />
                  </View>
                  <Text style={styles.allText}>Collections</Text>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </Pressable>

                <Pressable
                  onPress={() => dismiss(() => router.push('/offres'))}
                  style={({ pressed }) => [styles.all, pressed && styles.allPressed]}
                  accessibilityRole="button">
                  <View style={styles.allIcon}>
                    <Ionicons name="pricetag-outline" size={18} color={colors.primary} />
                  </View>
                  <Text style={styles.allText}>Offres</Text>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </Pressable>

                <Pressable
                  onPress={() => dismiss(() => router.push('/demande-d-achat'))}
                  style={({ pressed }) => [styles.all, pressed && styles.allPressed]}
                  accessibilityRole="button">
                  <View style={styles.allIcon}>
                    <Ionicons name="bag-add-outline" size={18} color={colors.primary} />
                  </View>
                  <Text style={styles.allText}>Demande d&apos;achat</Text>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </Pressable>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Catégories</Text>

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
                        hasSubcategories={subsOf(category).length > 0}
                        onPress={() =>
                          subsOf(category).length > 0
                            ? openSub(category)
                            : dismiss(() => openCatalogue({ terms: { category: [category.title] } }))
                        }
                      />
                    ))
                  )}
                </View>
              </ScrollView>
            </View>
            <View style={{ width: panelWidth }}>
              {picked ? (
                <CategorySubPane
                  title={picked.title}
                  count={counted ? categoryCounts.get(picked.title) : undefined}
                  subcategories={subsOf(picked)}
                  bottomInset={insets.bottom}
                  onBack={back}
                  onClose={() => dismiss()}
                  onSeeAll={() => dismiss(() => openCatalogue({ terms: { category: [picked.title] } }))}
                  onPressSubcategory={(sub) =>
                    dismiss(() => openCatalogue({ terms: { category: [picked.title], subcategory: [sub] } }))
                  }
                />
              ) : null}
            </View>
          </Animated.View>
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
  slider: { flex: 1, flexDirection: 'row' },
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
  all: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 16 },
  allPressed: { backgroundColor: colors.primarySoft },
  allIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  allText: { flex: 1, fontSize: 14.5, fontWeight: '700', color: colors.text },
  section: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    paddingHorizontal: 16,
    marginBottom: 6,
  },
  skeletons: { gap: 8, paddingHorizontal: 16 },
});
