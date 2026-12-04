import { router } from 'expo-router';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';
import { useBasket } from '@/providers/basket-provider';
import { basketUnitPrice } from '@/utils/basket-price';
import { colors } from '@/theme/colors';

import { BasketEmpty } from './BasketEmpty';
import { BasketHeader } from './BasketHeader';
import { BasketItemCard } from './BasketItemCard';
import { BasketSummary } from './BasketSummary';

export function BasketView() {
  const { items, isHydrated, updateQuantity, updateSize, removeFromBasket, clearBasket, refresh } = useBasket();
  const { refreshing, refresh: onRefresh } = usePullToRefresh(refresh);

  const itemCount = items.reduce((n, i) => n + i.quantity, 0);
  const total = items.reduce((sum, i) => sum + basketUnitPrice(i) * i.quantity, 0);

  const confirmClear = () =>
    Alert.alert('Vider le panier', 'Retirer tous les articles du panier ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Vider', style: 'destructive', onPress: () => clearBasket() },
    ]);

  const checkout = () => router.navigate('/checkout');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <BasketHeader count={itemCount} onClear={items.length > 0 ? confirmClear : undefined} />

      {!isHydrated ? (
        <ActivityIndicator color={colors.primary} style={styles.loading} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />
          }>
          {items.length === 0 ? (
            <BasketEmpty />
          ) : (
            <View style={styles.list}>
              {items.map((item) => (
                <BasketItemCard
                  key={item.id}
                  item={item}
                  onChangeQuantity={(i, quantity) => updateQuantity(i.id, quantity)}
                  onRemove={(i) => removeFromBasket(i.id)}
                  onChangeSize={(i, size) => updateSize(i.id, size)}
                />
              ))}
            </View>
          )}
        </ScrollView>
      )}

      {items.length > 0 ? <BasketSummary itemCount={itemCount} total={total} onCheckout={checkout} /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, flexGrow: 1 },
  list: { gap: 12 },
  loading: { marginTop: 48 },
});
