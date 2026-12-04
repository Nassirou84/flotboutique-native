import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme/colors';

/**
 * Pulses its children's opacity while content loads. Blocks inside share one animation so they pulse together.
 * Stays still when the system asks to reduce motion.
 */
export function SkeletonPulse({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  // Created once; kept in state because the React Compiler forbids reading refs during render.
  const [opacity] = useState(() => new Animated.Value(1));
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((on) => mounted && setReduceMotion(on)).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      opacity.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.45, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity, reduceMotion]);

  return (
    <Animated.View
      style={[style, { opacity }]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Chargement"
      accessibilityState={{ busy: true }}>
      {children}
    </Animated.View>
  );
}

/** A grey placeholder shape. */
export function SkeletonBlock({
  width = '100%',
  height,
  radius = 6,
  style,
}: {
  width?: DimensionValue;
  height: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.block, { width, height, borderRadius: radius }, style]} />;
}

const styles = StyleSheet.create({
  block: { backgroundColor: colors.chipBg },
});
