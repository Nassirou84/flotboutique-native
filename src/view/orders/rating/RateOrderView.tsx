import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useGetOrder } from '@/api/order/orders';
import { createRating, NEGATIVE_REVIEW_TAGS, POSITIVE_REVIEW_TAGS, RATING_ERRORS, RATING_LABELS, REVIEW_TAG_LABELS } from '@/api/review/ratings';
import { colors } from '@/theme/colors';
import type { OrderItem } from '@/types/order';
import { notifyError, notifySuccess } from '@/utils/notify';

import { ProductThumb } from '../ProductThumb';

const COMMENT_MAX = 5000;

const errorCode = (error: unknown) => (error && typeof error === 'object' ? (error as { error?: string }).error : undefined);

/** Rate the products of an order, one card per product. Ratings go live after moderation. */
export function RateOrderView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: order, isLoading } = useGetOrder(id);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8} style={styles.back} accessibilityRole="button" accessibilityLabel="Retour">
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>Donner mon avis</Text>
      </View>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {isLoading || !order ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <>
              <Text style={styles.muted}>Commande #{order.uid} · Votre avis aide les autres clients à choisir.</Text>
              {order.products
                .filter((item) => item.product.uid)
                .map((item) => (
                  <RatingCard key={item.id} orderUid={order.uid} item={item} />
                ))}
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function RatingCard({ orderUid, item }: { orderUid: string; item: OrderItem }) {
  const [rate, setRate] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [content, setContent] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<'draft' | 'published' | 'already_rated'>('draft');

  // Positive tags for good ratings, negative ones for poor ratings, both for an average one.
  const shownTags = rate >= 4 ? POSITIVE_REVIEW_TAGS : rate > 0 && rate <= 2 ? NEGATIVE_REVIEW_TAGS : [...POSITIVE_REVIEW_TAGS, ...NEGATIVE_REVIEW_TAGS];

  const changeRate = (value: number) => {
    setRate(value);
    const allowed: readonly string[] = value >= 4 ? POSITIVE_REVIEW_TAGS : value <= 2 ? NEGATIVE_REVIEW_TAGS : [...POSITIVE_REVIEW_TAGS, ...NEGATIVE_REVIEW_TAGS];
    setTags((prev) => prev.filter((t) => allowed.includes(t)));
  };

  const toggleTag = (tag: string) => setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));

  const publish = async () => {
    if (!rate || !item.product.uid) return;
    setBusy(true);
    try {
      await createRating({ orderUid, productUid: item.product.uid, rate, content: content.trim() || undefined, tags });
      setStatus('published');
      notifySuccess('Note publiée');
    } catch (error) {
      const code = errorCode(error);
      if (code === 'already_rated') setStatus('already_rated');
      else notifyError((code && RATING_ERRORS[code]) || 'Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setBusy(false);
    }
  };

  const header = (
    <View style={styles.productRow}>
      <ProductThumb size={56} slug={item.product.slug} />
      <Text style={styles.productTitle} numberOfLines={2}>
        {item.product.title}
      </Text>
    </View>
  );

  if (status !== 'draft') {
    return (
      <View style={styles.card}>
        {header}
        <View style={styles.doneRow}>
          <Ionicons name="checkmark-circle" size={20} color={colors.green} />
          <View style={styles.flex}>
            <Text style={styles.doneTitle}>{status === 'published' ? 'Note publiée' : 'Déjà noté'}</Text>
            <Text style={styles.muted}>
              {status === 'published'
                ? 'Merci ! Elle apparaîtra sur la page produit après vérification par notre équipe.'
                : 'Vous avez déjà noté ce produit pour cette commande.'}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.card, rate > 0 && styles.cardActive]}>
      {header}
      <View style={styles.stars} accessibilityRole="adjustable" accessibilityLabel={`Note : ${rate} sur 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable key={n} onPress={() => changeRate(n)} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${n} étoile${n > 1 ? 's' : ''}`}>
            <Ionicons name={rate >= n ? 'star' : 'star-outline'} size={32} color={colors.star} />
          </Pressable>
        ))}
        {rate > 0 ? <Text style={styles.rateLabel}>{RATING_LABELS[rate]}</Text> : null}
      </View>

      {rate > 0 ? (
        <>
          <Text style={styles.label}>Décrivez-le en quelques tags (facultatif)</Text>
          <View style={styles.chips}>
            {shownTags.map((tag) => {
              const active = tags.includes(tag);
              return (
                <Pressable key={tag} onPress={() => toggleTag(tag)} style={[styles.chip, active && styles.chipActive]} accessibilityRole="checkbox" accessibilityState={{ checked: active }}>
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{REVIEW_TAG_LABELS[tag]}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.label}>Votre commentaire (facultatif)</Text>
          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder="Qu'avez-vous aimé ou moins aimé ? Comment l'utilisez-vous ?"
            placeholderTextColor={colors.strike}
            multiline
            maxLength={COMMENT_MAX}
            style={styles.textarea}
          />
          <Pressable onPress={publish} disabled={busy} style={[styles.primary, busy && styles.disabled]} accessibilityRole="button">
            {busy ? <ActivityIndicator color={colors.surface} /> : <Text style={styles.primaryText}>Publier ma note</Text>}
          </Pressable>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, height: 56 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 20, fontWeight: '700', color: colors.text },
  content: { gap: 12, padding: 16, paddingBottom: 40 },
  muted: { fontSize: 13, lineHeight: 19, color: colors.textMuted },
  card: { gap: 12, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  cardActive: { borderColor: colors.primary },
  productRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  productTitle: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.text },
  stars: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rateLabel: { marginLeft: 6, fontSize: 14, fontWeight: '700', color: colors.text },
  label: { fontSize: 13, fontWeight: '600', color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: colors.border },
  chipActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  chipText: { fontSize: 12, fontWeight: '600', color: colors.text },
  chipTextActive: { color: colors.primary },
  textarea: { minHeight: 90, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, textAlignVertical: 'top', color: colors.text },
  primary: { height: 48, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontSize: 15, fontWeight: '700', color: colors.surface },
  disabled: { opacity: 0.5 },
  doneRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  doneTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
});
