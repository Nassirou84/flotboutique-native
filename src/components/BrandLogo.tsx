import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

// Flot Boutique app icon (blue square, white mark), rendered from assets/brand/icon-blue.svg (@2x/@3x included).
const LOGO = require('../../assets/brand/logo.png');

/** The Flot Boutique logo at `size` points. */
export function BrandLogo({ size = 32 }: { size?: number }) {
  return (
    <Image
      source={LOGO}
      style={[styles.logo, { width: size, height: size }]}
      contentFit="contain"
      accessibilityRole="image"
      accessibilityLabel="Flot Boutique"
    />
  );
}

const styles = StyleSheet.create({
  logo: { backgroundColor: 'transparent' },
});
