import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { cubicBezier } from 'react-native-reanimated';

import { DealCountdown } from './DealCountdown';

export type HeroSlide = {
  id: string;
  badge: string;
  /** Defaults to "flame" — set it when the slide isn't a time-limited deal, so the badge doesn't cry wolf. */
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  cta: string;
  /** Remote background image. Falls back to a dark gradient-like panel when absent. */
  image?: string;
  /** Background color when there is no image (a deal campaign's own color). */
  color?: string;
  /** When set, the live countdown to this date replaces the subtitle. */
  endsAt?: string;
  onPress: () => void;
};

const HEIGHT = 182;
/** Time each slide stays before the carousel moves on by itself. */
const AUTO_SLIDE_MS = 5000;
const DOT_TRANSITION = {
  transitionProperty: ['width', 'backgroundColor'] as ('width' | 'backgroundColor')[],
  transitionDuration: 250,
  transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
};

export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const { width } = useWindowDimensions();
  const slideWidth = width - 32;
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList<HeroSlide>>(null);
  // Held while a finger is on the carousel, and while the home tab is not on screen.
  const [dragging, setDragging] = useState(false);
  const focused = useIsFocused();

  const goTo = (next: number) => {
    listRef.current?.scrollToOffset({ offset: next * slideWidth, animated: true });
    setIndex(next);
  };

  // Moves to the next slide (back to the first after the last). Keyed on `index`, so a manual swipe restarts the wait.
  useEffect(() => {
    if (dragging || !focused || slides.length < 2) return;
    const timer = setTimeout(() => goTo((index + 1) % slides.length), AUTO_SLIDE_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, dragging, focused, slides.length, slideWidth]);

  return (
    <View style={[styles.wrap, { width: slideWidth }]}>
      <FlatList
        ref={listRef}
        data={slides}
        keyExtractor={(s) => s.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScrollBeginDrag={() => setDragging(true)}
        onScrollEndDrag={() => setDragging(false)}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / slideWidth))}
        renderItem={({ item }) => (
          <Pressable
            onPress={item.onPress}
            style={({ pressed }) => [
              styles.slide,
              { width: slideWidth },
              item.color ? { backgroundColor: item.color } : null,
              pressed && styles.slidePressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`${item.title}. ${item.cta}`}>
            {item.image ? <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} contentFit="cover" /> : null}
            {item.image || !item.color ? <View style={[StyleSheet.absoluteFill, styles.overlay]} /> : null}
            <View style={styles.glow} pointerEvents="none" />
            <View style={styles.badge}>
              <Ionicons name={item.icon ?? 'flame'} size={12} color="#fff" />
              <Text style={styles.badgeText}>{item.badge}</Text>
            </View>
            <Text style={styles.title} numberOfLines={2}>
              {item.title}
            </Text>
            {item.endsAt ? (
              <DealCountdown endsAt={item.endsAt} style={styles.subtitle} />
            ) : (
              <Text style={styles.subtitle} numberOfLines={1}>
                {item.subtitle}
              </Text>
            )}
            <View style={styles.cta}>
              <Text style={styles.ctaText} numberOfLines={1}>
                {item.cta}
              </Text>
              <Ionicons name="arrow-forward" size={16} color="#fff" />
            </View>
          </Pressable>
        )}
      />
      {slides.length > 1 ? (
        <View style={styles.dots}>
          {slides.map((s, i) => (
            <Pressable key={s.id} onPress={() => goTo(i)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Diapositive ${i + 1}`}>
              <Animated.View style={[styles.dot, i === index && styles.dotActive, DOT_TRANSITION]} />
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    height: HEIGHT,
    borderRadius: 20,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: '#0B1220',
    shadowColor: '#0F172A',
    shadowOpacity: 0.16,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  slide: { height: HEIGHT, padding: 18, justifyContent: 'flex-end', backgroundColor: '#0F1B33' },
  slidePressed: { opacity: 0.96 },
  overlay: { backgroundColor: 'rgba(8,14,28,0.55)' },
  glow: {
    ...StyleSheet.absoluteFill,
    experimental_backgroundImage: 'radial-gradient(circle at 88% 4%, rgba(255,106,61,0.55) 0%, transparent 55%)',
  },
  badge: {
    position: 'absolute',
    top: 18,
    left: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 7,
    borderCurve: 'continuous',
    experimental_backgroundImage: 'linear-gradient(120deg, #FF6A3D 0%, #FFB020 100%)',
  },
  badgeText: { color: '#fff', fontSize: 11.5, fontWeight: '800', letterSpacing: 0.3 },
  title: { color: '#fff', fontSize: 23, fontWeight: '800', letterSpacing: -0.3, lineHeight: 27 },
  subtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 13.5, marginTop: 3 },
  cta: {
    alignSelf: 'flex-start',
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 38,
    paddingHorizontal: 15,
    borderRadius: 10,
    borderCurve: 'continuous',
    backgroundColor: '#1D4ED8',
  },
  ctaText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  dots: { position: 'absolute', right: 18, bottom: 20, flexDirection: 'row', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotActive: { width: 18, backgroundColor: '#fff' },
});
