import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { RelatedItem } from '@/api/basket/basket';
import { resolveImage } from '@/data/products';
import { useBasket } from '@/providers/basket-provider';
import { useCurrency } from '@/providers/currency-provider';
import { colors } from '@/theme/colors';

type Props = { productTitle?: string; items: RelatedItem[]; onClose: () => void };

/** "Often bought together", shown after adding a product (the API sends these to signed-in users). */
export function RelatedItemsSheet({ productTitle, items, onClose }: Props) {
  const { addToBasket } = useBasket();
  const { format } = useCurrency();
  const [added, setAdded] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState<number | 'all' | null>(null);

  const add = async (item: RelatedItem) => {
    const { added: ok } = await addToBasket(item.id, { isFromRelated: true });
    if (ok) setAdded((prev) => new Set(prev).add(item.id));
    return ok;
  };

  const addOne = async (item: RelatedItem) => {
    setBusy(item.id);
    await add(item);
    setBusy(null);
  };

  const remaining = items.filter((i) => !added.has(i.id));
  const addAll = async () => {
    setBusy('all');
    for (const item of remaining) await add(item);
    setBusy(null);
  };

  // A product sold by size or with options needs its page to be added.
  const open = (item: RelatedItem) => {
    if (!item.slug) return;
    onClose();
    router.push({ pathname: '/product/[slug]', params: { slug: item.slug } });
  };

  return (
    <Modal visible={items.length > 0} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Souvent achetés ensemble</Text>
          {productTitle ? (
            <Text style={styles.description} numberOfLines={2}>
              Les clients qui ont acheté {productTitle} ont aussi ajouté ces articles.
            </Text>
          ) : null}

          <ScrollView contentContainerStyle={styles.list}>
            {items.map((item) => {
              const image = resolveImage(item.coverImage ?? undefined);
              const isAdded = added.has(item.id);
              return (
                <View key={item.id} style={styles.row}>
                  <Pressable onPress={() => open(item)} style={styles.rowMain} accessibilityRole="button">
                    {image ? (
                      <Image source={{ uri: image }} style={styles.image} contentFit="contain" />
                    ) : (
                      <View style={[styles.image, styles.placeholder]}>
                        <Ionicons name="cube-outline" size={22} color={colors.strike} />
                      </View>
                    )}
                    <View style={styles.text}>
                      <Text style={styles.name} numberOfLines={2}>
                        {item.title}
                      </Text>
                      {item.actualPrice ? <Text style={styles.price}>{format(item.actualPrice)}</Text> : null}
                    </View>
                  </Pressable>
                  <Pressable
                    onPress={() => addOne(item)}
                    disabled={isAdded || busy !== null}
                    style={[styles.addButton, isAdded && styles.addedButton]}
                    accessibilityRole="button">
                    {busy === item.id ? (
                      <ActivityIndicator size="small" color={colors.primary} />
                    ) : (
                      <Text style={[styles.addText, isAdded && styles.addedText]}>{isAdded ? 'Ajouté' : 'Ajouter'}</Text>
                    )}
                  </Pressable>
                </View>
              );
            })}
          </ScrollView>

          {remaining.length > 1 ? (
            <Pressable onPress={addAll} disabled={busy !== null} style={[styles.primary, busy !== null && styles.disabled]} accessibilityRole="button">
              {busy === 'all' ? (
                <ActivityIndicator color={colors.surface} />
              ) : (
                <Text style={styles.primaryText}>Ajouter les {remaining.length} au panier</Text>
              )}
            </Pressable>
          ) : null}
          <Pressable onPress={onClose} style={styles.secondary} accessibilityRole="button">
            <Text style={styles.secondaryText}>Continuer vos achats</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15, 23, 42, 0.4)' },
  sheet: { maxHeight: '80%', gap: 10, padding: 20, paddingBottom: 36, borderTopLeftRadius: 20, borderTopRightRadius: 20, backgroundColor: colors.surface },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  description: { fontSize: 13, color: colors.textMuted },
  list: { gap: 10, paddingVertical: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  image: { width: 56, height: 56, borderRadius: 8, backgroundColor: colors.imageBg },
  placeholder: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  text: { flex: 1, gap: 2 },
  name: { fontSize: 13, fontWeight: '600', color: colors.text },
  price: { fontSize: 13, fontWeight: '700', color: colors.primary },
  addButton: { minWidth: 76, height: 36, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  addedButton: { borderColor: colors.green, backgroundColor: colors.greenSoft },
  addText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  addedText: { color: colors.green },
  primary: { height: 48, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontSize: 15, fontWeight: '700', color: colors.surface },
  secondary: { height: 44, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontSize: 14, fontWeight: '700', color: colors.textMuted },
  disabled: { opacity: 0.5 },
});
