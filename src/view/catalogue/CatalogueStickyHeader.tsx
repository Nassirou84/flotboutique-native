import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';

import { CatalogueChips } from './CatalogueChips';
import type { Tag } from './constants';

type Props = {
  /** Shown once the full header has scrolled out of view. */
  visible: boolean;
  query: string;
  activeFilters: number;
  /** Related searches for the current results (from the search engine). */
  tag: Tag;
  onSelectTag: (tag: Tag) => void;
  keywords: string[];
  selectedKeyword: string | null;
  onPressSearch: () => void;
  onPressFilters: () => void;
  onPressKeyword: (keyword: string) => void;
};

/**
 * Compact header that slides down over the list while the full one is out of view: the search, the filters and the
 * related searches stay one tap away.
 */
export function CatalogueStickyHeader({
  visible,
  query,
  activeFilters,
  tag,
  onSelectTag,
  keywords,
  selectedKeyword,
  onPressSearch,
  onPressFilters,
  onPressKeyword,
}: Props) {
  const [progress] = useState(() => new Animated.Value(0));
  const [height, setHeight] = useState(120);
  // Absolutely placed children ignore the screen's safe-area padding: start below the status bar / notch ourselves.
  const insets = useSafeAreaInsets();

  useEffect(() => {
    Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: 200,
      // Not native-driven: the related searches are a horizontal ScrollView (JS-driven scroll), and animating this
      // bar's slide-in on the UI thread while that scroll is live raced the two on iOS, leaving the bar blurry.
      useNativeDriver: false,
    }).start();
  }, [progress, visible]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-height - 8, 0],
  });

  const focused = useIsFocused();

  return (
    <>
      {/* The device's own header (status bar / notch area) turns blue with the bar, with light icons on it. */}
      <Animated.View pointerEvents="none" style={[styles.statusArea, { height: insets.top, opacity: progress }]} />
      {visible && focused ? <StatusBar style="light" /> : null}
      {/* Clips the slide so the header never passes over the status bar; lets touches through to the list. */}
      <View pointerEvents="box-none" style={[styles.clip, { top: insets.top }]}>
        <Animated.View
          onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
          pointerEvents={visible ? 'auto' : 'none'}
          accessibilityElementsHidden={!visible}
          importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
          style={[styles.bar, { transform: [{ translateY }] }]}>
          <View style={styles.row}>
            <Pressable
              onPress={onPressSearch}
              style={styles.search}
              accessibilityRole="search"
              accessibilityLabel={query ? `Recherche : ${query}` : 'Rechercher des produits'}>
              <Ionicons name="search" size={17} color={colors.textMuted} />
              <Text style={[styles.searchText, !query && styles.placeholder]} numberOfLines={1}>
                {query || 'Rechercher des produits'}
              </Text>
            </Pressable>
            <Pressable
              onPress={onPressFilters}
              style={styles.filter}
              accessibilityRole="button"
              accessibilityLabel={activeFilters > 0 ? `Filtres, ${activeFilters} actifs` : 'Filtres'}>
              <Ionicons name="options" size={19} color={colors.primary} />
              {activeFilters > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{activeFilters}</Text>
                </View>
              ) : null}
            </Pressable>
          </View>

          <CatalogueChips
            onPrimary
            tag={tag}
            onSelectTag={onSelectTag}
            keywords={keywords}
            selectedKeyword={selectedKeyword}
            onPressKeyword={onPressKeyword}
          />
        </Animated.View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  statusArea: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: colors.primary },
  clip: {
    position: 'absolute',
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  bar: {
    gap: 8,
    paddingTop: 8,
    paddingBottom: 10,
    backgroundColor: colors.primary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
  },
  search: {
    flex: 1,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
  searchText: { flex: 1, fontSize: 14, color: colors.text },
  placeholder: { color: colors.strike },
  filter: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.orange,
  },
  badgeText: { fontSize: 10, fontWeight: '700', color: colors.surface },
});
