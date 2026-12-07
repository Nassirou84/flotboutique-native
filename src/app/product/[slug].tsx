import { useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';
import { ProductDetailView } from '@/view/products';

export default function ProductScreen() {
  // `brand`/`name` are already known from the card the customer tapped; the view shows them immediately
  // while it fetches the product itself.
  const { slug, brand, name } = useLocalSearchParams<{ slug: string; brand?: string; name?: string }>();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ProductDetailView slug={slug} brand={brand} name={name} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
});
